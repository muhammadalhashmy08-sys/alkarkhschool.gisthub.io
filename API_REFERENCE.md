# Architecture & API Reference

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (HTML/CSS/JS)                    │
│  ┌────────────┬──────────────┬───────────┬────────────────┐     │
│  │ Homepage   │ Auth Pages   │ Dashboards│ Course Pages   │     │
│  │ (index)    │ (login/reg)  │ (3 types) │ & Messaging    │     │
│  └────────────┴──────────────┴───────────┴────────────────┘     │
└────────────────────────────────┬────────────────────────────────┘
                                 │ REST API Calls
                                 │ (Fetch/AJAX)
┌────────────────────────────────▼────────────────────────────────┐
│                    Express.js Backend Server                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Middleware Layer                                         │   │
│  │  ├─ Authentication (JWT)  ├─ Error Handling             │   │
│  │  ├─ CORS                  ├─ Rate Limiting              │   │
│  │  ├─ Helmet Security       ├─ Request Validation         │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Routes Layer                                             │   │
│  │  ├─ /api/auth       ├─ /api/messages                    │   │
│  │  ├─ /api/courses    ├─ /api/comments                    │   │
│  │  ├─ /api/assignments├─ /api/admin                      │   │
│  │  └─ /api/submissions                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Controllers Layer (Business Logic)                      │   │
│  │  ├─ authController  ├─ messageController                │   │
│  │  ├─ courseController├─ commentController                │   │
│  │  ├─ assignmentCtrl  ├─ adminController                  │   │
│  │  └─ submissionCtrl                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────────┬────────────────────────────────┘
                                 │
        ┌────────────────────────┴────────────────────────┐
        │                                                  │
┌───────▼──────────┐                              ┌──────▼────────┐
│  MongoDB         │                              │  File System   │
│  ┌────────────┐  │                              │  (Attachments) │
│  │ Users      │  │                              └────────────────┘
│  │ Courses    │  │
│  │ Assignments│  │
│  │ Submissions│  │
│  │ Messages   │  │
│  │ Comments   │  │
│  └────────────┘  │
└───────────────────┘
```

---

## Request-Response Flow

### Authentication Flow:
```
User → Registration/Login → Validation → Password Hash (Bcrypt)
  ↓
Generate JWT Token → Store in LocalStorage → 
  ↓
Include in Authorization Header → Server Validates → Grant Access
```

### Course Enrollment Flow:
```
Student → View Courses (GET /api/courses) →
  ↓
Display Available Courses → Click Enroll →
  ↓
POST /api/courses/:id/enroll (with token) →
  ↓
Update Course.enrolledStudents → Update User.enrolledCourses →
  ↓
Add to Student Dashboard
```

### Assignment Submission Flow:
```
Student → View Assignments → Fill Form → Submit →
  ↓
POST /api/submissions (with assignment ID) →
  ↓
Create Submission Document → Update Assignment.submissions →
  ↓
Teacher views → GET /api/submissions/:assignmentId →
  ↓
Grade & Provide Feedback → PUT /api/submissions/:id/grade →
  ↓
Student views score in dashboard
```

---

## Complete API Reference

### Base URL
```
http://localhost:5000/api
```

### Authentication Headers
```javascript
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

## 1. Authentication Endpoints

### 1.1 Register User
```
POST /auth/register
Public endpoint

Request Body:
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (required, unique)",
  "password": "string (required, min 6 chars)",
  "role": "student|teacher (required)"
}

Response (201):
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student",
    "avatar": "url"
  }
}

Error Responses:
400 - Missing required fields
400 - Email already exists
400 - Invalid email format
```

### 1.2 Login User
```
POST /auth/login
Public endpoint

Request Body:
{
  "email": "string (required)",
  "password": "string (required)"
}

Response (200):
{
  "success": true,
  "token": "jwt_token",
  "user": { ... }
}

Error Responses:
400 - Missing email or password
401 - Invalid credentials
```

### 1.3 Get Current User
```
GET /auth/me
Protected endpoint (requires token)

Response (200):
{
  "success": true,
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student",
    "avatar": "url",
    "enrolledCourses": [{ ... }]
  }
}

Error Responses:
401 - Not authenticated
```

---

## 2. Course Endpoints

### 2.1 Get All Courses
```
GET /courses
Public endpoint

Query Parameters:
- isActive: boolean (optional)

Response (200):
{
  "success": true,
  "count": 5,
  "courses": [
    {
      "_id": "course_id",
      "title": "Mathematics 101",
      "code": "MATH101",
      "description": "Introduction to Mathematics",
      "credits": 3,
      "instructor": {
        "_id": "teacher_id",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@example.com"
      },
      "enrolledStudents": ["student_id1", "student_id2"],
      "maxStudents": 50,
      "schedule": {
        "days": ["Monday", "Wednesday"],
        "startTime": "09:00",
        "endTime": "10:30",
        "room": "Room 101"
      },
      "isActive": true
    }
  ]
}
```

### 2.2 Get Course by ID
```
GET /courses/:courseId
Public endpoint

Response (200):
{
  "success": true,
  "course": { ... course details ... }
}

Error Responses:
404 - Course not found
```

### 2.3 Create Course
```
POST /courses
Protected (Teacher/Admin only)

Request Body:
{
  "title": "string (required)",
  "code": "string (required, unique)",
  "description": "string (required)",
  "credits": "number 1-6 (required)",
  "maxStudents": "number (default: 50)",
  "schedule": {
    "days": ["Monday", "Wednesday"],
    "startTime": "09:00",
    "endTime": "10:30",
    "room": "Room 101"
  }
}

Response (201):
{
  "success": true,
  "course": { ... created course ... }
}

Error Responses:
400 - Missing required fields
400 - Duplicate course code
403 - Not authorized (must be teacher/admin)
```

### 2.4 Update Course
```
PUT /courses/:courseId
Protected (Course instructor or Admin)

Request Body:
{
  "title": "string",
  "description": "string",
  "credits": "number",
  "maxStudents": "number",
  "isActive": "boolean"
}

Response (200):
{
  "success": true,
  "course": { ... updated course ... }
}

Error Responses:
403 - Not authorized
404 - Course not found
```

### 2.5 Delete Course
```
DELETE /courses/:courseId
Protected (Admin only)

Response (200):
{
  "success": true,
  "message": "Course deleted successfully"
}

Error Responses:
403 - Not authorized
404 - Course not found
```

### 2.6 Enroll in Course
```
POST /courses/:courseId/enroll
Protected (Student only)

Response (200):
{
  "success": true,
  "message": "Enrolled in course successfully",
  "course": { ... updated course ... }
}

Error Responses:
400 - Already enrolled
400 - Course is full
404 - Course not found
403 - Not authorized (must be student)
```

### 2.7 Unenroll from Course
```
POST /courses/:courseId/unenroll
Protected (Student only)

Response (200):
{
  "success": true,
  "message": "Unenrolled from course successfully"
}

Error Responses:
404 - Course not found
```

---

## 3. Assignment Endpoints

### 3.1 Get All Assignments
```
GET /assignments
Protected endpoint

Query Parameters:
- courseId: string (optional, filter by course)

Response (200):
{
  "success": true,
  "count": 3,
  "assignments": [
    {
      "_id": "assignment_id",
      "title": "Assignment 1",
      "description": "First assignment",
      "course": {
        "_id": "course_id",
        "title": "Mathematics 101",
        "code": "MATH101"
      },
      "instructor": {
        "_id": "teacher_id",
        "firstName": "Jane",
        "lastName": "Smith"
      },
      "dueDate": "2024-12-31T23:59:59Z",
      "maxScore": 100,
      "submissions": ["submission_id1"],
      "isPublished": true
    }
  ]
}
```

### 3.2 Create Assignment
```
POST /assignments
Protected (Teacher/Admin only)

Request Body:
{
  "title": "string (required)",
  "description": "string",
  "courseId": "string (required)",
  "dueDate": "ISO string (required)",
  "maxScore": "number (default: 100)",
  "attachments": [
    {
      "name": "string",
      "url": "string"
    }
  ]
}

Response (201):
{
  "success": true,
  "assignment": { ... created assignment ... }
}

Error Responses:
400 - Missing required fields
404 - Course not found
403 - Not authorized
```

### 3.3 Update Assignment
```
PUT /assignments/:assignmentId
Protected (Course instructor or Admin)

Request Body:
{
  "title": "string",
  "description": "string",
  "dueDate": "ISO string",
  "maxScore": "number",
  "isPublished": "boolean"
}

Response (200):
{
  "success": true,
  "assignment": { ... updated assignment ... }
}

Error Responses:
403 - Not authorized
404 - Assignment not found
```

### 3.4 Delete Assignment
```
DELETE /assignments/:assignmentId
Protected (Course instructor or Admin)

Response (200):
{
  "success": true,
  "message": "Assignment deleted successfully"
}

Error Responses:
403 - Not authorized
404 - Assignment not found
```

---

## 4. Submission Endpoints

### 4.1 Submit Assignment
```
POST /submissions
Protected (Student only)

Request Body:
{
  "assignmentId": "string (required)",
  "content": "string (required)",
  "attachments": [
    {
      "name": "string",
      "url": "string"
    }
  ]
}

Response (201):
{
  "success": true,
  "message": "Assignment submitted successfully",
  "submission": {
    "_id": "submission_id",
    "assignment": "assignment_id",
    "student": "student_id",
    "content": "submission content",
    "submittedAt": "2024-12-15T10:30:00Z",
    "score": null,
    "feedback": null
  }
}

Error Responses:
400 - Missing required fields
404 - Assignment not found
```

### 4.2 Get Submissions
```
GET /submissions/:assignmentId
Protected (Teacher/Admin only)

Response (200):
{
  "success": true,
  "count": 2,
  "submissions": [
    {
      "_id": "submission_id",
      "assignment": "assignment_id",
      "student": {
        "_id": "student_id",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com"
      },
      "content": "submission content",
      "submittedAt": "2024-12-15T10:30:00Z",
      "score": 85,
      "feedback": "Good work"
    }
  ]
}

Error Responses:
403 - Not authorized
404 - Assignment not found
```

### 4.3 Grade Submission
```
PUT /submissions/:submissionId/grade
Protected (Teacher/Admin only)

Request Body:
{
  "score": "number (0-maxScore)",
  "feedback": "string"
}

Response (200):
{
  "success": true,
  "message": "Submission graded successfully",
  "submission": { ... graded submission ... }
}

Error Responses:
403 - Not authorized
404 - Submission not found
```

---

## 5. Message Endpoints

### 5.1 Get Inbox
```
GET /messages/inbox
Protected endpoint

Response (200):
{
  "success": true,
  "count": 3,
  "messages": [
    {
      "_id": "message_id",
      "sender": {
        "_id": "sender_id",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@example.com",
        "avatar": "url"
      },
      "subject": "Assignment Feedback",
      "content": "Great work on the assignment",
      "isRead": false,
      "createdAt": "2024-12-15T10:30:00Z"
    }
  ]
}
```

### 5.2 Get Sent Messages
```
GET /messages/sent
Protected endpoint

Response (200):
{
  "success": true,
  "count": 2,
  "messages": [ ... ]
}
```

### 5.3 Send Message
```
POST /messages
Protected endpoint

Request Body:
{
  "recipientId": "string (required)",
  "subject": "string",
  "content": "string (required)",
  "courseId": "string (optional)"
}

Response (201):
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "message_id",
    "sender": { ... },
    "recipient": { ... },
    "subject": "Subject",
    "content": "Message content",
    "isRead": false,
    "createdAt": "2024-12-15T10:30:00Z"
  }
}

Error Responses:
400 - Missing required fields
404 - Recipient not found
```

### 5.4 Mark as Read
```
PUT /messages/:messageId/read
Protected endpoint

Response (200):
{
  "success": true,
  "message": "Message marked as read",
  "data": { ... message with isRead: true ... }
}

Error Responses:
403 - Not authorized (not recipient)
404 - Message not found
```

---

## 6. Comment Endpoints

### 6.1 Get Course Comments
```
GET /comments/:courseId
Protected endpoint

Response (200):
{
  "success": true,
  "count": 5,
  "comments": [
    {
      "_id": "comment_id",
      "author": {
        "_id": "user_id",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "url"
      },
      "content": "Great course!",
      "likes": ["user_id1", "user_id2"],
      "replies": [
        {
          "author": {
            "_id": "user_id",
            "firstName": "Jane",
            "lastName": "Smith",
            "avatar": "url"
          },
          "content": "I agree!",
          "createdAt": "2024-12-15T10:30:00Z"
        }
      ],
      "createdAt": "2024-12-14T10:30:00Z"
    }
  ]
}
```

### 6.2 Create Comment
```
POST /comments
Protected endpoint

Request Body:
{
  "courseId": "string (required)",
  "content": "string (required)",
  "assignmentId": "string (optional)"
}

Response (201):
{
  "success": true,
  "message": "Comment created successfully",
  "comment": { ... created comment ... }
}

Error Responses:
400 - Missing required fields
```

### 6.3 Add Reply
```
POST /comments/:commentId/reply
Protected endpoint

Request Body:
{
  "content": "string (required)"
}

Response (200):
{
  "success": true,
  "message": "Reply added successfully",
  "comment": { ... comment with new reply ... }
}

Error Responses:
404 - Comment not found
```

### 6.4 Like Comment
```
POST /comments/:commentId/like
Protected endpoint

Response (200):
{
  "success": true,
  "message": "Like toggled successfully",
  "comment": { ... comment with updated likes ... }
}

Error Responses:
404 - Comment not found
```

### 6.5 Delete Comment
```
DELETE /comments/:commentId
Protected (Comment author or Admin)

Response (200):
{
  "success": true,
  "message": "Comment deleted successfully"
}

Error Responses:
403 - Not authorized
404 - Comment not found
```

---

## 7. Admin Endpoints

### 7.1 Get All Users
```
GET /admin/users
Protected (Admin only)

Response (200):
{
  "success": true,
  "count": 15,
  "users": [
    {
      "_id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "student",
      "isActive": true,
      "department": "Science",
      "enrolledCourses": ["course_id1"]
    }
  ]
}

Error Responses:
403 - Not authorized (must be admin)
```

### 7.2 Update User
```
PUT /admin/users/:userId
Protected (Admin only)

Request Body:
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "role": "student|teacher|admin",
  "isActive": "boolean",
  "department": "string"
}

Response (200):
{
  "success": true,
  "message": "User updated successfully",
  "user": { ... updated user ... }
}

Error Responses:
403 - Not authorized
404 - User not found
```

### 7.3 Delete User
```
DELETE /admin/users/:userId
Protected (Admin only)

Response (200):
{
  "success": true,
  "message": "User deleted successfully"
}

Error Responses:
403 - Not authorized
404 - User not found
```

### 7.4 Get Statistics
```
GET /admin/statistics
Protected (Admin only)

Response (200):
{
  "success": true,
  "statistics": {
    "totalUsers": 50,
    "totalStudents": 35,
    "totalTeachers": 10,
    "totalAdmins": 5,
    "totalCourses": 8
  }
}

Error Responses:
403 - Not authorized
```

---

## Error Handling

### Standard Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### HTTP Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers Returned**:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

---

## Authentication Header Examples

```javascript
// Fetch with token
const token = localStorage.getItem('token');

fetch('http://localhost:5000/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

---

**Last Updated**: December 2024

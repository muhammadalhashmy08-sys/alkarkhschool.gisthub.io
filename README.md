# School Management System - Documentation

## Overview

SchoolHub is a professional, scalable, and robust school management system built with modern web technologies. It provides a comprehensive platform for students, teachers, and administrators to manage academic operations efficiently.

## Project Structure

```
school-management-system/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   ├── assignmentController.js
│   │   ├── submissionController.js
│   │   ├── messageController.js
│   │   ├── commentController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Assignment.js
│   │   ├── Submission.js
│   │   ├── Message.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── assignmentRoutes.js
│   │   ├── submissionRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── commentRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   └── tokenUtils.js
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── app.js
│   │   └── auth.js
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── courses.html
│   │   ├── student-dashboard.html
│   │   ├── teacher-dashboard.html
│   │   ├── admin-dashboard.html
│   │   └── about.html
│   └── index.html
├── tests/
│   ├── api.test.js
│   └── jest.config.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Responsive Design
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT (JSON Web Tokens), Bcrypt
- **Security**: Helmet, CORS, Rate Limiting, Password Hashing
- **Testing**: Jest, Supertest
- **Database**: MongoDB with Mongoose ODM

## Features Implemented

### 1. Authentication & Authorization
- User registration (Student/Teacher/Admin)
- JWT-based login system
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Protected routes and endpoints

### 2. User Management
- User profiles with avatar and bio
- User activation/deactivation
- Department and phone information
- Enrolled courses tracking

### 3. Course Management
- Create, update, delete courses (Teacher/Admin)
- Course enrollment and unenrollment (Student)
- Course schedule and materials
- Maximum student capacity
- Course metadata (code, credits, description)

### 4. Assignments & Submissions
- Create and manage assignments (Teacher)
- Assignment submission by students
- Grading system with feedback
- Submission tracking
- Score management

### 5. Messaging System
- Send and receive messages
- Message subject and content
- Course-specific messaging
- Read/unread status
- Attachment support

### 6. Comments & Interactions
- Course-wide comment section
- Reply to comments
- Like/unlike functionality
- Assignment-specific comments
- User interaction tracking

### 7. Dashboard Features
- **Student Dashboard**: View enrolled courses, assignments, messages, profile
- **Teacher Dashboard**: Create courses, manage assignments, view submissions, send messages
- **Admin Dashboard**: Manage users, courses, view system statistics

### 8. Admin Panel
- User management (edit, delete, activate/deactivate)
- Course management
- System statistics
- Role-based administration

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation Steps

1. **Clone the repository**
```bash
cd school-management-system
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school-management
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

4. **Start MongoDB**
```bash
# For local MongoDB
mongod

# Or use MongoDB Atlas for cloud database
```

5. **Start the backend server**
```bash
npm run dev
```

Server will run on `http://localhost:5000`

6. **Open frontend**
- Open `index.html` in a browser or use a local web server
- Frontend will communicate with backend at `http://localhost:5000/api`

## API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "student" // or "teacher"
}

Response (201):
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response (200):
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer jwt_token_here

Response (200):
{
  "success": true,
  "user": { ... user details ... }
}
```

### Course Endpoints

#### Get All Courses
```
GET /api/courses

Response (200):
{
  "success": true,
  "count": 5,
  "courses": [ ... courses array ... ]
}
```

#### Create Course (Teacher/Admin)
```
POST /api/courses
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "title": "Mathematics 101",
  "code": "MATH101",
  "description": "Introduction to Mathematics",
  "credits": 3,
  "maxStudents": 50
}
```

#### Enroll in Course (Student)
```
POST /api/courses/:courseId/enroll
Authorization: Bearer jwt_token_here
```

#### Unenroll from Course (Student)
```
POST /api/courses/:courseId/unenroll
Authorization: Bearer jwt_token_here
```

### Assignment Endpoints

#### Create Assignment (Teacher)
```
POST /api/assignments
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "title": "Assignment 1",
  "description": "First assignment",
  "courseId": "course_id",
  "dueDate": "2024-12-31T23:59:59Z",
  "maxScore": 100
}
```

#### Get Assignments
```
GET /api/assignments?courseId=course_id
Authorization: Bearer jwt_token_here
```

#### Submit Assignment (Student)
```
POST /api/submissions
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "assignmentId": "assignment_id",
  "content": "Assignment content",
  "attachments": []
}
```

### Message Endpoints

#### Get Inbox
```
GET /api/messages/inbox
Authorization: Bearer jwt_token_here
```

#### Send Message
```
POST /api/messages
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "recipientId": "recipient_user_id",
  "subject": "Subject",
  "content": "Message content",
  "courseId": "course_id (optional)"
}
```

### Comment Endpoints

#### Get Course Comments
```
GET /api/comments/:courseId
Authorization: Bearer jwt_token_here
```

#### Create Comment
```
POST /api/comments
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "courseId": "course_id",
  "content": "Comment text",
  "assignmentId": "assignment_id (optional)"
}
```

### Admin Endpoints

#### Get All Users
```
GET /api/admin/users
Authorization: Bearer admin_jwt_token
```

#### Get Statistics
```
GET /api/admin/statistics
Authorization: Bearer admin_jwt_token
```

#### Delete User
```
DELETE /api/admin/users/:userId
Authorization: Bearer admin_jwt_token
```

## Database Models

### User Schema
- firstName, lastName
- email (unique)
- password (hashed)
- role (student, teacher, admin)
- avatar, bio
- isActive
- enrolledCourses (array of Course references)
- phone, department

### Course Schema
- title, code (unique)
- description
- credits
- instructor (Teacher reference)
- enrolledStudents (array of User references)
- maxStudents
- schedule (days, times, room)
- materials (array of file references)
- isActive

### Assignment Schema
- title, description
- course (Course reference)
- instructor (User reference)
- dueDate
- maxScore
- submissions (array of Submission references)
- attachments, materials
- isPublished

### Submission Schema
- assignment, student
- content
- submittedAt, gradedAt
- score, feedback
- gradedBy (User reference)
- attachments

### Message Schema
- sender, recipient
- subject, content
- course (optional)
- isRead, readAt
- attachments

### Comment Schema
- author, course
- assignment (optional)
- content, likes
- replies (array with author, content, timestamp)
- createdAt, updatedAt

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
- Authentication (registration, login, profile)
- Course management (create, retrieve, enroll, unenroll)
- Assignments (create, retrieve, submit)
- User authorization and role-based access

## Security Features

1. **Password Hashing**: Bcrypt with 10 salt rounds
2. **JWT Authentication**: Secure token-based authentication
3. **CORS**: Configurable cross-origin requests
4. **Rate Limiting**: 100 requests per 15 minutes per IP
5. **Helmet**: HTTP headers security middleware
6. **Input Validation**: Express validator for request data
7. **Role-Based Access Control**: Different permissions for student, teacher, admin
8. **Environment Variables**: Sensitive data stored in .env file

## Best Practices Implemented

1. **MVC Architecture**: Separation of concerns with models, controllers, routes
2. **Error Handling**: Centralized error handling middleware
3. **Middleware**: Authentication and error handling middleware
4. **RESTful API**: Proper HTTP methods and status codes
5. **Scalability**: Modular structure for easy expansion
6. **Code Organization**: Logical folder structure
7. **Security**: Industry-standard security practices
8. **Testing**: Comprehensive test coverage
9. **Documentation**: Well-documented code and API
10. **Responsive Design**: Mobile-friendly frontend

## Responsive Design

- Mobile-first approach
- Breakpoints at 768px and 480px
- Flexible grid layouts
- Touch-friendly buttons
- Readable typography on all devices
- Responsive images

## Future Enhancements

1. WebSocket support for real-time messaging
2. File upload functionality for assignments
3. Video conferencing integration
4. Progress analytics for students
5. Email notifications
6. Mobile app
7. Advanced search and filtering
8. Calendar integration
9. Payment processing for premium features
10. AI-powered tutoring assistant

## Troubleshooting

### Connection Issues
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify network connectivity

### Authentication Errors
- Clear browser cookies and local storage
- Check JWT_SECRET in .env file
- Verify token expiration

### CORS Issues
- Ensure CORS_ORIGIN in .env matches frontend URL
- Check browser console for detailed errors

### Port Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID process_id /F
```

## Support & Contact

For issues, questions, or feature requests, please contact the development team.

## License

MIT License - Feel free to use this project for educational purposes.

---

**Last Updated**: December 2024
**Version**: 1.0.0

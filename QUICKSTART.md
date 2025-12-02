# Quick Start Guide - School Management System

## 🚀 Getting Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd school-management-system
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school-management
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRE=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### Step 3: Start MongoDB
Option A - Local:
```bash
mongod
```

Option B - MongoDB Atlas (Cloud):
- Create account at https://www.mongodb.com/cloud/atlas
- Get connection string
- Update MONGODB_URI in .env

### Step 4: Start Backend Server
```bash
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB Connected: localhost
```

### Step 5: Open Frontend
- Open `frontend/index.html` in your browser
- Or use a local server: `python -m http.server 8000`
- Navigate to `http://localhost:8000`

---

## 🎯 Test the Application

### Create Test Accounts

**Student Account:**
1. Go to Register page
2. Fill in:
   - First Name: John
   - Last Name: Doe
   - Email: student@example.com
   - Password: student123
   - Role: Student
3. Click Register

**Teacher Account:**
1. Go to Register page
2. Fill in:
   - First Name: Jane
   - Last Name: Smith
   - Email: teacher@example.com
   - Password: teacher123
   - Role: Teacher
3. Click Register

### Create Admin Account (via Database)
```bash
# In MongoDB shell or MongoDB Compass
db.users.insertOne({
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@example.com",
  "password": "$2a$10$...", // bcrypt hashed password
  "role": "admin",
  "isActive": true,
  "createdAt": new Date()
})
```

### Test Course Enrollment
1. Login as Student
2. Go to Courses page
3. Find course and click "Enroll"
4. Check Student Dashboard → My Courses

### Test Teacher Features
1. Login as Teacher
2. Go to Courses (Dashboard)
3. Create a new course
4. Create assignments in the course
5. View enrolled students

### Test Admin Panel
1. Login as Admin
2. Navigate to Admin Dashboard
3. View statistics
4. Manage users and courses

---

## 📊 API Quick Reference

### Test with Curl

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Get Courses:**
```bash
curl http://localhost:5000/api/courses
```

**Create Course (with token):**
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Math 101",
    "code": "MATH101",
    "description": "Basic Math",
    "credits": 3
  }'
```

---

## 🧪 Run Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

Expected output:
```
PASS  tests/api.test.js
  Authentication Tests
    ✓ should register a new student
    ✓ should not register with duplicate email
    ✓ should login successfully
    ...
  Course Tests
    ✓ should create a new course
    ✓ should retrieve all courses
    ...

Tests: 15 passed, 15 total
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `backend/server.js` | Main Express server |
| `backend/config/database.js` | MongoDB connection |
| `frontend/index.html` | Homepage |
| `frontend/pages/login.html` | Login page |
| `frontend/css/style.css` | Global styling |
| `package.json` | Dependencies and scripts |
| `.env` | Environment variables |

---

## 🔧 Development Commands

```bash
# Start development server (with auto-reload)
npm run dev

# Start production server
npm start

# Run tests
npm test

# View lint errors (if configured)
npm run lint
```

---

## 🛠️ Common Issues & Solutions

### Error: "EADDRINUSE: address already in use :::5000"
**Solution:** Port 5000 is already in use
```bash
# Windows: Kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### Error: "MongoDB connection failed"
**Solution:**
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in `.env`
- Verify network/firewall if using MongoDB Atlas

### Error: "CORS policy error"
**Solution:**
- Check CORS_ORIGIN in `.env`
- Should match your frontend URL

### Error: "Invalid token"
**Solution:**
- Check JWT_SECRET in `.env`
- Clear browser local storage
- Re-login to get new token

---

## 📚 File Structure Details

```
backend/
├── config/       # Configuration files
├── controllers/  # Business logic
├── middleware/   # Custom middleware
├── models/       # Database schemas
├── routes/       # API endpoints
└── utils/        # Helper functions

frontend/
├── css/          # Stylesheets
├── js/           # JavaScript utilities
├── pages/        # HTML pages
└── index.html    # Homepage
```

---

## 🔐 Security Checklist

Before deployment:
- [ ] Change JWT_SECRET to a strong value
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas for cloud
- [ ] Enable HTTPS
- [ ] Update CORS_ORIGIN to production domain
- [ ] Set secure cookies
- [ ] Enable rate limiting
- [ ] Add input validation
- [ ] Set up logging

---

## 📖 Learn More

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [JWT Guide](https://jwt.io/introduction)
- [REST API Best Practices](https://restfulapi.net/)

---

## 🎓 Project Features Summary

✅ User authentication (JWT)
✅ Role-based access (Student/Teacher/Admin)
✅ Course management
✅ Assignment system
✅ Grading system
✅ Messaging system
✅ Comments & interactions
✅ Admin dashboard
✅ Responsive design
✅ Comprehensive API
✅ Test coverage
✅ Security best practices

---

## 📞 Support

Need help? Check:
1. `README.md` - Full documentation
2. Console errors (F12 in browser)
3. Server logs in terminal
4. MongoDB connection status

---

**Ready to deploy?** See README.md for deployment instructions.

Happy coding! 🎉

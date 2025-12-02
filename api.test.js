const request = require('supertest');
const app = require('../backend/server');
const User = require('../backend/models/User');
const Course = require('../backend/models/Course');
const Assignment = require('../backend/models/Assignment');

let authToken;
let userId;
let courseId;
let teacherToken;

describe('Authentication Tests', () => {
  beforeAll(async () => {
    // Clear existing test users
    await User.deleteMany({ email: /^test/ });
  });

  describe('POST /api/auth/register', () => {
    it('should register a new student', async () => {
      const response = await request(app).post('/api/auth/register').send({
        firstName: 'Test',
        lastName: 'Student',
        email: 'teststudent@example.com',
        password: 'password123',
        role: 'student',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user.email).toBe('teststudent@example.com');
      expect(response.body.user.role).toBe('student');

      authToken = response.body.token;
      userId = response.body.user.id;
    });

    it('should not register with duplicate email', async () => {
      await request(app).post('/api/auth/register').send({
        firstName: 'Test',
        lastName: 'Student',
        email: 'teststudent@example.com',
        password: 'password123',
        role: 'student',
      });

      const response = await request(app).post('/api/auth/register').send({
        firstName: 'Test',
        lastName: 'Student2',
        email: 'teststudent@example.com',
        password: 'password123',
        role: 'student',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should register a new teacher', async () => {
      const response = await request(app).post('/api/auth/register').send({
        firstName: 'Test',
        lastName: 'Teacher',
        email: 'testteacher@example.com',
        password: 'password123',
        role: 'teacher',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.role).toBe('teacher');

      teacherToken = response.body.token;
    });

    it('should validate required fields', async () => {
      const response = await request(app).post('/api/auth/register').send({
        firstName: 'Test',
        lastName: 'User',
        // missing email and password
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'teststudent@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
    });

    it('should fail login with incorrect password', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'teststudent@example.com',
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail login with non-existent email', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nonexistent@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return authenticated user profile', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe('teststudent@example.com');
    });

    it('should fail without authentication token', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('Course Tests', () => {
  describe('POST /api/courses', () => {
    it('should create a new course as teacher', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Mathematics 101',
          code: 'MATH101',
          description: 'Introduction to Mathematics',
          credits: 3,
          maxStudents: 50,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.course.title).toBe('Mathematics 101');
      expect(response.body.course.code).toBe('MATH101');

      courseId = response.body.course._id;
    });

    it('should not allow student to create course', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Physics 101',
          code: 'PHY101',
          description: 'Introduction to Physics',
          credits: 3,
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/courses', () => {
    it('should retrieve all courses', async () => {
      const response = await request(app).get('/api/courses');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.courses)).toBe(true);
      expect(response.body.count).toBeGreaterThanOrEqual(1);
    });

    it('should retrieve course by ID', async () => {
      const response = await request(app).get(`/api/courses/${courseId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.course._id).toBe(courseId);
    });
  });

  describe('POST /api/courses/:id/enroll', () => {
    it('should enroll student in course', async () => {
      const response = await request(app)
        .post(`/api/courses/${courseId}/enroll`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.course.enrolledStudents).toContain(userId);
    });

    it('should not allow duplicate enrollment', async () => {
      const response = await request(app)
        .post(`/api/courses/${courseId}/enroll`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/courses/:id/unenroll', () => {
    it('should unenroll student from course', async () => {
      const response = await request(app)
        .post(`/api/courses/${courseId}/unenroll`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

describe('Assignment Tests', () => {
  let assignmentId;

  describe('POST /api/assignments', () => {
    it('should create assignment as teacher', async () => {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);

      const response = await request(app)
        .post('/api/assignments')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Assignment 1',
          description: 'First assignment',
          courseId: courseId,
          dueDate: dueDate.toISOString(),
          maxScore: 100,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.assignment.title).toBe('Assignment 1');

      assignmentId = response.body.assignment._id;
    });
  });

  describe('GET /api/assignments', () => {
    it('should retrieve assignments', async () => {
      const response = await request(app)
        .get('/api/assignments')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.assignments)).toBe(true);
    });

    it('should filter assignments by course', async () => {
      const response = await request(app)
        .get(`/api/assignments?courseId=${courseId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

describe('Health Check', () => {
  it('should return health status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Server is running');
  });
});

module.exports = { authToken, userId, courseId, teacherToken };

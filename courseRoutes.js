const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  unenrollCourse,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getCourses);
router.get('/:id', getCourseById);

router.use(protect); // All routes below require authentication

router.post('/', authorize('teacher', 'admin'), createCourse);
router.put('/:id', authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);

router.post('/:id/enroll', authorize('student'), enrollCourse);
router.post('/:id/unenroll', authorize('student'), unenrollCourse);

module.exports = router;

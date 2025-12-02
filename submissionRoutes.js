const express = require('express');
const {
  submitAssignment,
  getSubmissions,
  gradeSubmission,
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All routes require authentication

router.post('/', authorize('student'), submitAssignment);
router.get('/:assignmentId', authorize('teacher', 'admin'), getSubmissions);
router.put('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;

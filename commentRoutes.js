const express = require('express');
const {
  getCourseComments,
  createComment,
  addReply,
  likeComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All routes require authentication

router.get('/:courseId', getCourseComments);
router.post('/', createComment);
router.post('/:id/reply', addReply);
router.post('/:id/like', likeComment);
router.delete('/:id', deleteComment);

module.exports = router;

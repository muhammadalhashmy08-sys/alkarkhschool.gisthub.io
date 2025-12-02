const Comment = require('../models/Comment');
const User = require('../models/User');

// @route   GET /api/comments/:courseId
// @access  Private
const getCourseComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ course: req.params.courseId })
      .populate('author', 'firstName lastName avatar')
      .populate('replies.author', 'firstName lastName avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/comments
// @access  Private
const createComment = async (req, res, next) => {
  try {
    const { courseId, assignmentId, content } = req.body;

    const comment = new Comment({
      author: req.user.id,
      course: courseId,
      assignment: assignmentId || null,
      content,
    });

    await comment.save();
    await comment.populate('author', 'firstName lastName avatar');

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/comments/:id/reply
// @access  Private
const addReply = async (req, res, next) => {
  try {
    const { content } = req.body;

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    comment.replies.push({
      author: req.user.id,
      content,
    });

    await comment.save();
    await comment.populate('replies.author', 'firstName lastName avatar');

    res.status(200).json({
      success: true,
      message: 'Reply added successfully',
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/comments/:id/like
// @access  Private
const likeComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    if (comment.likes.includes(req.user.id)) {
      comment.likes = comment.likes.filter(
        (id) => id.toString() !== req.user.id
      );
    } else {
      comment.likes.push(req.user.id);
    }

    await comment.save();

    res.status(200).json({
      success: true,
      message: 'Like toggled successfully',
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourseComments,
  createComment,
  addReply,
  likeComment,
  deleteComment,
};

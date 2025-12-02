const Message = require('../models/Message');
const User = require('../models/User');

// @route   GET /api/messages/inbox
// @access  Private
const getInbox = async (req, res, next) => {
  try {
    const messages = await Message.find({ recipient: req.user.id })
      .populate('sender', 'firstName lastName email avatar')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/messages/sent
// @access  Private
const getSent = async (req, res, next) => {
  try {
    const messages = await Message.find({ sender: req.user.id })
      .populate('recipient', 'firstName lastName email')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { recipientId, subject, content, courseId } = req.body;

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      });
    }

    const message = new Message({
      sender: req.user.id,
      recipient: recipientId,
      subject,
      content,
      course: courseId || null,
    });

    await message.save();
    await message.populate('sender', 'firstName lastName email');
    await message.populate('recipient', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/messages/:id/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (message.recipient.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this message',
      });
    }

    message.isRead = true;
    message.readAt = new Date();
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInbox,
  getSent,
  sendMessage,
  markAsRead,
};

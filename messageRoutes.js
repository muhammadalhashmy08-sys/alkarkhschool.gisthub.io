const express = require('express');
const {
  getInbox,
  getSent,
  sendMessage,
  markAsRead,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All routes require authentication

router.get('/inbox', getInbox);
router.get('/sent', getSent);
router.post('/', sendMessage);
router.put('/:id/read', markAsRead);

module.exports = router;

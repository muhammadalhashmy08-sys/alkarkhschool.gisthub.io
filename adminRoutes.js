const express = require('express');
const {
  getUsers,
  updateUser,
  deleteUser,
  getStatistics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin')); // All routes require authentication and admin role

router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/statistics', getStatistics);

module.exports = router;

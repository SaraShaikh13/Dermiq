const express = require('express');
const { getAllUsers, updateProfile, getProfile } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();
router.get('/', protect, admin, getAllUsers);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
module.exports = router;

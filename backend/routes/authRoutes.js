const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  googleLogin,
  uploadResume,
  deleteResume,
  getStudentResume,
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.get('/me', protect, getMe);
router.put('/resume', protect, uploadResume);
router.delete('/resume', protect, deleteResume);
router.get('/students/:id/resume', protect, adminOnly, getStudentResume);

module.exports = router;

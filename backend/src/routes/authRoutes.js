const express = require('express');
const router = express.Router();
const { register, login, getMe, updateLanguage } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/language', protect, updateLanguage);

// Verification document upload endpoint during registration (files remain private under protected route)
router.post('/upload-doc', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  return res.json({
    success: true,
    filename: req.file.filename,
    originalName: req.file.originalname,
    url: `/api/uploads/${req.file.filename}`
  });
});

module.exports = router;

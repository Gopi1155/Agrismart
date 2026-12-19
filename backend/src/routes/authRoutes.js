const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');
const router = express.Router();
const { register, login, getMe, updateLanguage, updateAvatar } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const KycFile = require('../models/KycFile');
const { memoryStore } = require('../config/db');

const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/language', protect, updateLanguage);
router.put('/avatar', protect, updateAvatar);

// Verification document upload endpoint during registration (persisted in MongoDB + disk)
router.post('/upload-doc', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  let persistedInDb = false;
  try {
    const fileBuffer = fs.readFileSync(req.file.path);
    if (!Array.isArray(memoryStore.kycFiles)) memoryStore.kycFiles = [];
    memoryStore.kycFiles.unshift({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype || 'application/octet-stream',
      size: req.file.size || fileBuffer.length,
      data: fileBuffer
    });
    if (memoryStore.kycFiles.length > 50) memoryStore.kycFiles.length = 50;

    if (mongoose.connection.readyState === 1) {
      await KycFile.findOneAndUpdate(
        { filename: req.file.filename },
        {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype || 'application/octet-stream',
          size: req.file.size || fileBuffer.length,
          data: fileBuffer
        },
        { upsert: true, new: true }
      );
      persistedInDb = true;
    }
  } catch (err) {
    console.warn('⚠️ KYC file DB persistence warning:', err.message);
  }

  return res.json({
    success: true,
    filename: req.file.filename,
    originalName: req.file.originalname,
    persistedInDb,
    url: `/api/uploads/${req.file.filename}`
  });
});

module.exports = router;

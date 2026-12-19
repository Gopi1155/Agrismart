const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExt = /\.(jpeg|jpg|png|gif|webp|heic|heif|pdf|doc|docx)$/i;
  const allowedMime = /^(image\/(jpeg|jpg|png|gif|webp|heic|heif)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document))$/i;

  const hasValidExt = allowedExt.test(path.extname(file.originalname || '').toLowerCase());
  const hasValidMime = allowedMime.test(file.mimetype || '');

  if (hasValidExt || hasValidMime) {
    return cb(null, true);
  }
  return cb(new Error('Only images (JPG, PNG, WEBP, GIF, HEIC) and documents (PDF, DOC, DOCX) are allowed'));
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max for KYC verification images & PDF documents
  fileFilter: fileFilter
});

module.exports = upload;

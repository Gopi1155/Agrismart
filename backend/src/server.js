const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { connectDB } = require('./config/db');

const fs = require('fs');

// Realtime .env File Watcher & Dynamic Reloader
const envFilePath = path.join(__dirname, '../.env');

const reloadEnvRealtime = () => {
  try {
    if (fs.existsSync(envFilePath)) {
      dotenv.config({ path: envFilePath, override: true });
      console.log(`⚡ [Realtime .env] Sync complete! Updated process.env live from disk (${new Date().toLocaleTimeString()})`);
      connectDB();
    }
  } catch (err) {
    console.error(`⚠️ [Realtime .env] Sync error:`, err.message);
  }
};

// Initial environment load
reloadEnvRealtime();

// Watch .env file on disk for instant real-time updates
if (fs.existsSync(envFilePath)) {
  let watchTimeout = null;
  fs.watch(envFilePath, (eventType) => {
    if (eventType === 'change' || eventType === 'rename') {
      if (watchTimeout) clearTimeout(watchTimeout);
      watchTimeout = setTimeout(() => {
        reloadEnvRealtime();
      }, 100);
    }
  });
  console.log(`📡 Realtime .env file watcher active for: ${envFilePath}`);
}

const app = express();

// Strict CORS Policy: Allow only trusted frontend/admin origins (+ configurable ALLOWED_ORIGINS)
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
];

const getAllowedOrigins = () => {
  const custom = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...custom]));
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (getAllowedOrigins().includes(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error(`CORS blocked: origin "${origin}" is not allowed.`);
      corsErr.status = 403;
      return callback(corsErr);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Protected KYC Document & Uploads Endpoint (Requires JWT + Admin or Document Owner)
const { protect } = require('./middleware/auth');
const mongoose = require('mongoose');
const User = require('./models/User');
const KycFile = require('./models/KycFile');
const { memoryStore } = require('./config/db');

const uploadsRootDir = path.resolve(__dirname, '../uploads');

const serveProtectedUpload = async (req, res) => {
  try {
    const rawParam = decodeURIComponent(String(req.params.filename || '')).replace(/^\/?(api\/)?uploads\//, '');
    const safeFilename = path.basename(rawParam);
    if (!safeFilename || safeFilename.startsWith('.')) {
      return res.status(400).json({ success: false, message: 'Invalid document filename.' });
    }

    const resolvedPath = path.resolve(uploadsRootDir, safeFilename);
    if (!resolvedPath.startsWith(uploadsRootDir + path.sep)) {
      return res.status(403).json({ success: false, message: 'Invalid document path.' });
    }

    const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
    let isOwner = false;

    if (!isAdmin && req.user) {
      if (req.user.verificationDoc === safeFilename) {
        isOwner = true;
      } else if (mongoose.connection.readyState === 1 && req.user.id) {
        try {
          const dbUser = await User.findById(req.user.id).select('verificationDoc');
          if (dbUser && dbUser.verificationDoc === safeFilename) {
            isOwner = true;
          }
        } catch (e) {}
      } else if (memoryStore && Array.isArray(memoryStore.users)) {
        const memUser = memoryStore.users.find(
          (u) => String(u._id) === String(req.user.id)
        );
        if (memUser && memUser.verificationDoc === safeFilename) {
          isOwner = true;
        }
      }
    }

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only Admin officers or the document owner can access KYC files.'
      });
    }

    if (fs.existsSync(resolvedPath)) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      return res.sendFile(resolvedPath);
    }

    // Fallback to persistent MongoDB / memoryStore KYC storage (survives Render sleep/redeploy)
    let storedDoc = null;
    if (mongoose.connection.readyState === 1) {
      try {
        storedDoc = await KycFile.findOne({ filename: safeFilename }).lean();
      } catch (e) {
        storedDoc = null;
      }
    }
    if (!storedDoc && Array.isArray(memoryStore.kycFiles)) {
      storedDoc = memoryStore.kycFiles.find((f) => f.filename === safeFilename) || null;
    }

    if (storedDoc && storedDoc.data) {
      const buf = Buffer.isBuffer(storedDoc.data)
        ? storedDoc.data
        : Buffer.from(storedDoc.data.buffer || storedDoc.data);
      res.setHeader('Content-Type', storedDoc.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      return res.send(buf);
    }

    return res.status(404).json({ success: false, message: 'KYC document file not found.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

app.get('/uploads/:filename', protect, serveProtectedUpload);
app.get('/api/uploads/:filename', protect, serveProtectedUpload);

// Connect Database
connectDB();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const locationRoutes = require('./routes/locationRoutes');
const productRoutes = require('./routes/productRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const requestRoutes = require('./routes/requestRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const mandiRoutes = require('./routes/mandiRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const aiRoutes = require('./routes/aiRoutes');
const districtServiceRoutes = require('./routes/districtServiceRoutes');
const adminRoutes = require('./routes/adminRoutes');
const whatsappRoutes = require('./routes/whatsappRoutes');
const logisticsPoolRoutes = require('./routes/logisticsPoolRoutes');
const schemesRoutes = require('./routes/schemesRoutes');
const { startDailyMandiScheduler } = require('./utils/whatsappService');

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'AgriSmart Full-Stack Platform API',
    timestamp: new Date().toISOString(),
    coreRule: 'Centralized AgriSmart Service Coordination Active (No Direct Role-to-Role Exposure)'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/products', productRoutes);
app.use('/api/fertilizers', productRoutes); // Alias for Fertilizers
app.use('/api/equipment', equipmentRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/district-services', districtServiceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/logistics-pools', logisticsPoolRoutes);
app.use('/api/schemes', schemesRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🌾 AgriSmart Backend Server running on port ${PORT}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log(`🛡️ Core Business Rule: No Direct Role-to-Role Connections`);
  console.log(`=======================================================`);
  startDailyMandiScheduler();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use by another process.`);
    console.error(`💡 Tip: Run 'npx kill-port ${PORT}' or close the other running terminal.`);
  } else {
    console.error('Server error:', err);
  }
});

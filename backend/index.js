const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB, isDatabaseConnected } = require('./config/db');
const { isGeminiConfigured, getModelName } = require('./services/geminiService');
const aiRoutes = require('./routes/aiRoutes');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');

const app = express();

// CORS configured for local dev (file://, Live Server, Vite, or deployed domain)
const allowedOrigin = process.env.CLIENT_URL || '*';
app.use(
  cors({
    origin: allowedOrigin === '*' ? true : allowedOrigin.split(',').map((s) => s.trim()),
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));

// Health check endpoint
function buildHealthPayload() {
  return {
    app: 'VibeCode Studio Backend',
    status: 'running',
    database: isDatabaseConnected() ? 'connected' : 'disconnected (guest mode active)',
    geminiConfigured: isGeminiConfigured(),
    model: getModelName()
  };
}

app.get('/api/health', (req, res) => {
  res.status(200).json(buildHealthPayload());
});

// API Routes
app.use('/api/ai', aiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);

// Serve Frontend statically when ../frontend exists
const frontendDir = path.resolve(__dirname, '..', 'frontend');
if (fs.existsSync(frontendDir)) {
  app.use(express.static(frontendDir));
  app.get('/', (req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json(buildHealthPayload());
  });
}

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

async function startServer() {
  await connectDB();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log('====================================================');
    console.log(`VibeCode Studio Full-Stack running on port ${port}`);
    console.log(`Studio App  : http://localhost:${port}/`);
    console.log(`Health Check: http://localhost:${port}/api/health`);
    console.log('====================================================');
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, buildHealthPayload };

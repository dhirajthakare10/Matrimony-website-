const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Requests
app.use(cors({
  origin: '*', // For local development, allow any client origin
  credentials: true
}));

// Parse request bodies
app.use(express.json());

// Set up public static file serving for photos only
// Notice: uploads/documents is NOT static. It is protected and served only via /api/admin/documents/:filename
app.use('/uploads/photos', express.static(path.join(__dirname, 'uploads', 'photos')));

// Mount API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/interests', require('./routes/interests'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/stories', require('./routes/stories'));
app.use('/api/ads', require('./routes/ads'));
app.use('/api/admin', require('./routes/admin'));

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Boot Database and Start Server
async function startServer() {
  try {
    const db = await initializeDatabase();
    app.set('db', db);
    console.log('SQLite database initialized successfully.');

    app.listen(PORT, () => {
      console.log(`Express Server running on port ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

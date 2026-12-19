const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const requestTracker = require('./middleware/requestLogger');
const ssrRoutes = require('./routes/ssrRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const profileRoutes = require('./routes/profileRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const trackerRoutes = require('./routes/trackerRoutes');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const PROD_URL = 'https://smart-user-management-system-mjbu.onrender.com';

app.set('trust proxy', 1);

// Request tracking, logging & CORS
app.use(requestTracker);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(
  cors({
    origin: [process.env.CLIENT_URL, PROD_URL, 'http://localhost:5173'].filter(Boolean),
    credentials: true,
  })
);

// Configure EJS as the server-side view engine (Level 1)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Parse URL-encoded form bodies and JSON payloads
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '5mb' }));

// Mount Level 1 SSR routes under /ssr
app.use('/ssr', ssrRoutes);

// Mount Level 3 & 4 REST API routes with rate limiting
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/tracker', trackerRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', stage: 'Level 4 - Task 8', requestId: req.requestId });
});

// Serve React SaaS SPA in production when client/dist exists
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');
if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/ssr')) {
      return next();
    }
    return res.sendFile(clientIndexHtml);
  });
}

// Centralized error handler
app.use(errorHandler);

if (require.main === module) {
  Promise.all([connectDB(), connectRedis()])
    .then(() => {
      app.listen(PORT, () => {
        console.log(`SUMS server running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Startup failed:', err.message);
      process.exit(1);
    });
}

module.exports = app;

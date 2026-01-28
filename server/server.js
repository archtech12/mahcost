const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { validateEnv } = require('./config/validateEnv');
const logger = require('./utils/logger');
const healthChecker = require('./utils/healthChecker');
const startupChecker = require('./utils/startupChecker');
const ErrorHandler = require('./utils/errorHandler');
const dbConnectionManager = require('./utils/dbConnectionManager');
const resourceMonitor = require('./utils/resourceMonitor');
const gracefulShutdown = require('./utils/gracefulShutdown');
const backupManager = require('./utils/backupManager');

// Security middleware
const {
  apiLimiter,
  authLimiter,
  contactLimiter,
  helmetConfig,
  securityLogger,
  securityErrorHandler,
} = require('./middleware/security');

// Import mongo sanitize directly
const mongoSanitize = require('express-mongo-sanitize');

// Import routes
const applicationRoutes = require('./routes/applications');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const adminFeesRoutes = require('./routes/adminFees');
const programRoutes = require('./routes/programs');
const subjectRoutes = require('./routes/subjects');
const userRoutes = require('./routes/users');
const notificationRoutes = require('./routes/notifications');
const inquiryRoutes = require('./routes/inquiries');
const paymentRoutes = require('./routes/payments');
const studentAuthRoutes = require('./routes/studentAuth');
const studentRoutes = require('./routes/student');
const adminStudentRoutes = require('./routes/adminStudents');

// Run startup checks
(async () => {
  try {
    const startupResult = await startupChecker.runAllChecks();
    if (!startupResult.allPassed) {
      logger.error('Startup checks failed. Exiting...');
      console.error('Startup checks failed. Exiting...');
      process.exit(1);
    }
  } catch (error) {
    logger.error('Error during startup checks', error);
    console.error('Error during startup checks:', error);
    process.exit(1);
  }
})();

validateEnv();
const app = express();

// Start resource monitoring
resourceMonitor.startMonitoring(30000); // Check every 30 seconds

// Schedule regular backups (every 24 hours)
backupManager.scheduleBackups(24);

// Middleware
// Security middleware first
app.use(helmetConfig);
app.use(securityLogger);

// Body parsing middleware (must come before mongoSanitize)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// MongoDB sanitize (must come after body parsing)
app.use(mongoSanitize());

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.CLIENT_URL,
      'https://macohst.edu.ng',
      'https://www.macohst.edu.ng',
      'https://macohst.edu.ng',
      'https://api.macohst.edu.ng',
      'https://awufking.com.ng',
      'https://www.awufking.com.ng'
    ];

    // Allow requests with no origin (like mobile apps, curl requests)
    if (!origin) return callback(null, true);

    const isAllowed = allowedOrigins.some(allowedOrigin =>
      origin === allowedOrigin ||
      (allowedOrigin.startsWith('http') && origin.startsWith(allowedOrigin))
    );

    callback(null, isAllowed);
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
  exposedHeaders: ['set-cookie']
};
app.use(cors(corsOptions));

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);
app.use('/api/inquiries/', contactLimiter);

// MongoDB Connection with resilience
dbConnectionManager.connect(process.env.MONGODB_URI)
  .then(() => {
    logger.info('MongoDB connected successfully through connection manager');
    console.log('MongoDB connected successfully through connection manager');
  })
  .catch(err => {
    logger.error('MongoDB connection failed', err);
    console.log('MongoDB connection failed:', err);
    // Don't exit here, let the application continue but with degraded functionality
  });

// Create admin user if it doesn't exist (add this after mongoose connection)
const User = require('./models/User');
const createAdminUser = async () => {
  try {
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const adminUser = new User({
        username: 'admin',
        password: 'admin123',
        role: 'admin'
      });
      await adminUser.save();
      logger.info('Admin user created successfully');
      console.log('Admin user created successfully');
      console.log('Username: admin');
      console.log('Password: [HIDDEN_FOR_SECURITY]');
    }
  } catch (error) {
    logger.error('Error creating admin user', error);
    console.error('Error creating admin user:', error);
  }
};

// Call this function after mongoose connects
mongoose.connection.once('open', () => {
  createAdminUser();

  // Initialize Paystack service with database settings
  logger.info('MongoDB connected, initializing Paystack service...');
  console.log('MongoDB connected, initializing Paystack service...');
  const paystackService = require('./services/paystackService');
  paystackService.updateConfiguration().then(() => {
    logger.info('Paystack service update completed');
    console.log('Paystack service update completed');
  }).catch((error) => {
    logger.error('Error updating Paystack service', error);
    console.error('Error updating Paystack service:', error);
  });
});

// Health check endpoint for monitoring
app.get('/health', async (req, res) => {
  try {
    const healthData = await healthChecker.performHealthCheck();
    res.status(healthData.status === 'healthy' ? 200 : 503).json(healthData);
  } catch (error) {
    logger.error('Health check failed', error);
    ErrorHandler.handle(error, req, res);
  }
});

// Resource usage endpoint
app.get('/resources', (req, res) => {
  try {
    const resourceData = resourceMonitor.checkResources();
    if (resourceData) {
      res.json({
        status: 'success',
        data: resourceData
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve resource data'
      });
    }
  } catch (error) {
    ErrorHandler.handle(error, req, res);
  }
});

// Backup endpoints
app.get('/backup/status', (req, res) => {
  try {
    const backups = backupManager.listBackups();
    res.json({
      status: 'success',
      data: backups
    });
  } catch (error) {
    ErrorHandler.handle(error, req, res);
  }
});

app.post('/backup/perform', async (req, res) => {
  try {
    const result = await backupManager.performBackup();
    res.json({
      status: result.success ? 'success' : 'error',
      data: result
    });
  } catch (error) {
    ErrorHandler.handle(error, req, res);
  }
});

// Routes
app.use('/api/applications', applicationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/fees', adminFeesRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/student/auth', studentAuthRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin/students', adminStudentRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'MACOHST API is running!' });
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Error handling middleware
app.use((err, req, res, next) => {
  ErrorHandler.handle(err, req, res, next);
});

// Error handling middleware
app.use(securityErrorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Setup graceful shutdown handlers
gracefulShutdown.setupSignalHandlers();
gracefulShutdown.setupForceShutdownTimer(15000); // 15 seconds timeout

// Add server to graceful shutdown handlers
gracefulShutdown.addShutdownHandler(async () => {
  return new Promise((resolve) => {
    server.close(() => {
      logger.info('Server closed');
      console.log('Server closed');
      resolve();
    });
  });
});

const server = app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  console.log(`Server is running on port ${PORT}`);
});

// Handle database disconnection events through the connection manager
// These are now handled in the dbConnectionManager
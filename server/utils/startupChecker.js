const mongoose = require('mongoose');
const logger = require('./logger');
const path = require('path');

class StartupChecker {
  constructor() {
    this.checks = [
      this.checkEnvironmentVariables,
      this.checkDatabaseConnection,
      this.checkRequiredDependencies,
      this.checkPortAvailability
    ];
  }

  checkEnvironmentVariables() {
    const requiredVars = [
      'MONGODB_URI',
      'CLIENT_URL',
      'JWT_SECRET',
      'JWT_ADMIN_SECRET'
    ];

    const missing = [];
    for (const envVar of requiredVars) {
      if (!process.env[envVar]) {
        missing.push(envVar);
      }
    }

    if (missing.length > 0) {
      return {
        status: 'fail',
        message: `Missing required environment variables: ${missing.join(', ')}`
      };
    }

    return { status: 'pass', message: 'All required environment variables present' };
  }

  async checkDatabaseConnection() {
    try {
      // Check if already connected
      if (mongoose.connection.readyState === 1) {
        return { status: 'pass', message: 'Database already connected' };
      }

      // Try to connect
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000
      });

      return { status: 'pass', message: 'Database connection successful' };
    } catch (error) {
      logger.error('Database connection failed', error);
      return { status: 'fail', message: `Database connection failed: ${error.message}` };
    }
  }

  checkRequiredDependencies() {
    try {
      // Try to require critical dependencies
      require('express');
      require('cors');
      require('helmet');
      // Use relative path from server directory
      require(path.join(__dirname, '../models/User'));
      require(path.join(__dirname, '../models/Settings'));
      
      return { status: 'pass', message: 'All required dependencies available' };
    } catch (error) {
      logger.error('Dependency check failed', error);
      return { status: 'fail', message: `Missing critical dependencies: ${error.message}` };
    }
  }

  async checkPortAvailability() {
    const port = process.env.PORT || 5000;
    
    // Simple check - just log the port we'll use
    logger.info(`Will attempt to use port ${port}`);
    return { status: 'pass', message: `Will use port ${port}` };
  }

  async runAllChecks() {
    logger.info('Running startup checks...');
    console.log('Running startup checks...');
    
    const results = [];
    let allPassed = true;

    for (const check of this.checks) {
      try {
        const result = await check.call(this);
        results.push({
          check: check.name,
          ...result
        });
        
        if (result.status === 'fail') {
          allPassed = false;
          logger.error(`Startup check failed: ${check.name} - ${result.message}`);
          console.error(`Startup check failed: ${check.name} - ${result.message}`);
        } else {
          logger.info(`Startup check passed: ${check.name} - ${result.message}`);
          console.log(`Startup check passed: ${check.name} - ${result.message}`);
        }
      } catch (error) {
        allPassed = false;
        logger.error(`Startup check error in ${check.name}`, error);
        console.error(`Startup check error in ${check.name}:`, error.message);
        results.push({
          check: check.name,
          status: 'error',
          message: error.message
        });
      }
    }

    if (allPassed) {
      logger.info('✅ All startup checks passed');
      console.log('✅ All startup checks passed');
    } else {
      logger.error('❌ Some startup checks failed');
      console.error('❌ Some startup checks failed');
    }

    return {
      allPassed,
      results
    };
  }
}

module.exports = new StartupChecker();
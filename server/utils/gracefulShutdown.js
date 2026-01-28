const logger = require('./logger');
const dbConnectionManager = require('./dbConnectionManager');
const resourceMonitor = require('./resourceMonitor');

class GracefulShutdownManager {
  constructor() {
    this.shutdownHandlers = [];
    this.isShuttingDown = false;
  }

  // Register a shutdown handler
  addShutdownHandler(handler) {
    if (typeof handler === 'function') {
      this.shutdownHandlers.push(handler);
      logger.info('Shutdown handler registered');
    }
  }

  // Execute all shutdown handlers
  async executeShutdownHandlers() {
    logger.info(`Executing ${this.shutdownHandlers.length} shutdown handlers`);
    
    for (const handler of this.shutdownHandlers) {
      try {
        await handler();
        logger.info('Shutdown handler executed successfully');
      } catch (error) {
        logger.error('Error in shutdown handler', error);
      }
    }
  }

  // Main shutdown procedure
  async shutdown(signal) {
    if (this.isShuttingDown) {
      logger.warn(`Shutdown already in progress, ignoring ${signal}`);
      return;
    }

    this.isShuttingDown = true;
    logger.info(`Received ${signal}, initiating graceful shutdown`);
    console.log(`Received ${signal}, initiating graceful shutdown`);

    try {
      // Stop resource monitoring
      resourceMonitor.stopMonitoring();
      logger.info('Resource monitoring stopped');

      // Execute custom shutdown handlers
      await this.executeShutdownHandlers();

      // Close database connections
      logger.info('Closing database connections');
      await dbConnectionManager.disconnect();

      // Log final message
      logger.info('Graceful shutdown completed');
      console.log('Graceful shutdown completed');

      // Exit process
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown', error);
      console.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  }

  // Force shutdown if graceful shutdown takes too long
  forceShutdown() {
    logger.warn('Force shutdown initiated');
    console.warn('Force shutdown initiated');
    process.exit(1);
  }

  // Set up signal handlers
  setupSignalHandlers() {
    // SIGTERM - termination signal (e.g., from PM2 or Kubernetes)
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received');
      this.shutdown('SIGTERM');
    });

    // SIGINT - interrupt signal (e.g., Ctrl+C)
    process.on('SIGINT', () => {
      logger.info('SIGINT signal received');
      this.shutdown('SIGINT');
    });

    // SIGUSR2 - used by nodemon
    process.on('SIGUSR2', () => {
      logger.info('SIGUSR2 signal received');
      this.shutdown('SIGUSR2');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', error);
      console.error('Uncaught Exception:', error);
      this.shutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection', { reason, promise });
      console.error('Unhandled Rejection:', reason);
      this.shutdown('unhandledRejection');
    });
  }

  // Set up a force shutdown timer
  setupForceShutdownTimer(timeout = 10000) { // 10 seconds default
    setTimeout(() => {
      if (this.isShuttingDown) {
        logger.error('Graceful shutdown timed out, forcing shutdown');
        console.error('Graceful shutdown timed out, forcing shutdown');
        this.forceShutdown();
      }
    }, timeout);
  }
}

module.exports = new GracefulShutdownManager();
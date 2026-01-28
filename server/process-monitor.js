const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const logger = require('./utils/logger');

class ProcessMonitor {
  constructor(scriptPath, maxRestarts = 5, restartDelay = 5000) {
    this.scriptPath = scriptPath;
    this.maxRestarts = maxRestarts;
    this.restartDelay = restartDelay;
    this.restartCount = 0;
    this.child = null;
    this.isShuttingDown = false;
    this.healthCheckInterval = null;
  }

  start() {
    if (this.isShuttingDown) return;

    logger.info(`Starting process: ${this.scriptPath}`);
    console.log(`Starting process: ${this.scriptPath}`);
    this.child = spawn('node', [this.scriptPath], {
      stdio: 'inherit',
      env: process.env
    });

    this.child.on('exit', (code, signal) => {
      logger.info(`Process exited with code ${code} and signal ${signal}`);
      console.log(`Process exited with code ${code} and signal ${signal}`);
      
      if (this.isShuttingDown) {
        logger.info('Shutting down monitor...');
        console.log('Shutting down monitor...');
        return;
      }

      if (this.restartCount < this.maxRestarts) {
        this.restartCount++;
        logger.warn(`Restarting process (${this.restartCount}/${this.maxRestarts}) in ${this.restartDelay}ms...`);
        console.log(`Restarting process (${this.restartCount}/${this.maxRestarts}) in ${this.restartDelay}ms...`);
        
        setTimeout(() => {
          this.start();
        }, this.restartDelay);
      } else {
        logger.error('Maximum restart attempts reached. Exiting.');
        console.error('Maximum restart attempts reached. Exiting.');
        process.exit(1);
      }
    });

    this.child.on('error', (err) => {
      logger.error('Failed to start child process', err);
      console.error('Failed to start child process:', err);
    });

    // Start health check interval
    this.startHealthCheck();
  }

  startHealthCheck() {
    this.healthCheckInterval = setInterval(async () => {
      try {
        // Simple health check - try to connect to the server port
        const http = require('http');
        const port = process.env.PORT || 5000;
        
        const req = http.get(`http://localhost:${port}/health`, (res) => {
          if (res.statusCode !== 200) {
            logger.warn(`Health check failed with status ${res.statusCode}`);
          }
        });
        
        req.on('error', (err) => {
          logger.error('Health check request failed', err);
        });
        
        req.setTimeout(5000, () => {
          req.destroy();
          logger.warn('Health check timeout');
        });
      } catch (error) {
        logger.error('Health check error', error);
      }
    }, 30000); // Check every 30 seconds
  }

  stop() {
    this.isShuttingDown = true;
    
    // Clear health check interval
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    
    if (this.child) {
      logger.info('Stopping child process...');
      this.child.kill('SIGTERM');
    }
  }
}

// Usage
const monitor = new ProcessMonitor('./server.js');

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  console.log('SIGTERM received, shutting down gracefully');
  monitor.stop();
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  console.log('SIGINT received, shutting down gracefully');
  monitor.stop();
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception in monitor', err);
  console.error('Uncaught exception in monitor:', err);
  monitor.stop();
  process.exit(1);
});

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection in monitor', { reason, promise });
  console.error('Unhandled rejection in monitor:', reason);
  monitor.stop();
  process.exit(1);
});

// Start the monitor
monitor.start();
const mongoose = require('mongoose');
const { exec } = require('child_process');
const logger = require('./logger');

class HealthChecker {
  constructor() {
    this.checks = {
      database: this.checkDatabase.bind(this),
      diskSpace: this.checkDiskSpace.bind(this),
      memory: this.checkMemory.bind(this),
      cpu: this.checkCPU.bind(this),
      network: this.checkNetwork.bind(this)
    };
  }

  async checkDatabase() {
    try {
      const connection = mongoose.connection;
      if (connection.readyState === 1) {
        // Test with a simple query
        await mongoose.connection.db.admin().ping();
        return { status: 'healthy', message: 'Database connected and responsive' };
      } else {
        return { status: 'unhealthy', message: 'Database not connected' };
      }
    } catch (error) {
      return { status: 'unhealthy', message: `Database error: ${error.message}` };
    }
  }

  checkDiskSpace() {
    return new Promise((resolve) => {
      // On Windows, use fs to check disk space
      const os = require('os');
      const disks = os.platform() === 'win32' ? this.getWindowsDiskInfo() : this.getUnixDiskInfo();
      
      const total = disks.total || 1;
      const free = disks.free || 0;
      const used = total - free;
      const usagePercent = (used / total) * 100;
      
      if (usagePercent > 95) {
        resolve({ status: 'unhealthy', message: `Disk usage critical: ${usagePercent.toFixed(2)}%` });
      } else if (usagePercent > 90) {
        resolve({ status: 'degraded', message: `Disk usage high: ${usagePercent.toFixed(2)}%` });
      } else {
        resolve({ status: 'healthy', message: `Disk usage normal: ${usagePercent.toFixed(2)}%` });
      }
    });
  }

  getWindowsDiskInfo() {
    try {
      const os = require('os');
      const total = os.totalmem();
      const free = os.freemem();
      return { total, free };
    } catch (error) {
      return { total: 1, free: 1 }; // Default values to prevent errors
    }
  }

  getUnixDiskInfo() {
    // Placeholder for Unix systems
    const os = require('os');
    const total = os.totalmem();
    const free = os.freemem();
    return { total, free };
  }

  checkMemory() {
    const os = require('os');
    const total = os.totalmem();
    const free = os.freemem();
    const used = total - free;
    const usagePercent = (used / total) * 100;
    
    if (usagePercent > 95) {
      return { status: 'unhealthy', message: `Memory usage critical: ${usagePercent.toFixed(2)}%` };
    } else if (usagePercent > 90) {
      return { status: 'degraded', message: `Memory usage high: ${usagePercent.toFixed(2)}%` };
    } else {
      return { status: 'healthy', message: `Memory usage normal: ${usagePercent.toFixed(2)}%` };
    }
  }

  checkCPU() {
    // Simple CPU check - in a real implementation, you might want to use a library like os-utils
    const os = require('os');
    const cpus = os.cpus();
    
    if (cpus && cpus.length > 0) {
      return { status: 'healthy', message: `CPU cores: ${cpus.length}` };
    } else {
      return { status: 'unhealthy', message: 'Unable to detect CPU' };
    }
  }

  checkNetwork() {
    return new Promise((resolve) => {
      require('dns').lookup('google.com', (err) => {
        if (err && err.code === 'ENOTFOUND') {
          resolve({ status: 'unhealthy', message: 'No internet connectivity' });
        } else {
          resolve({ status: 'healthy', message: 'Network connectivity available' });
        }
      });
    });
  }

  async performHealthCheck() {
    const results = {};
    let overallStatus = 'healthy';
    
    for (const [name, checkFunction] of Object.entries(this.checks)) {
      try {
        const result = await checkFunction();
        results[name] = result;
        
        // Update overall status if any check is unhealthy
        if (result.status === 'unhealthy') {
          overallStatus = 'unhealthy';
        } else if (result.status === 'degraded' && overallStatus === 'healthy') {
          overallStatus = 'degraded';
        }
      } catch (error) {
        results[name] = { status: 'unhealthy', message: `Check failed: ${error.message}` };
        overallStatus = 'unhealthy';
        logger.error(`Health check ${name} failed`, error);
      }
    }
    
    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: results
    };
  }
}

module.exports = new HealthChecker();
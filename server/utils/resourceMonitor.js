const os = require('os');
const logger = require('./logger');

class ResourceMonitor {
  constructor() {
    this.monitoringInterval = null;
    this.alertThresholds = {
      cpu: 90, // percentage
      memory: 90, // percentage
      disk: 90, // percentage
      responseTime: 5000 // milliseconds
    };
  }

  startMonitoring(interval = 60000) { // Default: check every minute
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    this.monitoringInterval = setInterval(() => {
      this.checkResources();
    }, interval);

    logger.info(`Resource monitoring started with ${interval}ms interval`);
  }

  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      logger.info('Resource monitoring stopped');
    }
  }

  checkResources() {
    try {
      const cpuUsage = this.getCPUUsage();
      const memoryUsage = this.getMemoryUsage();
      const diskUsage = this.getDiskUsage();
      
      const resourceData = {
        timestamp: new Date().toISOString(),
        cpu: cpuUsage,
        memory: memoryUsage,
        disk: diskUsage
      };

      // Log resource usage
      logger.info('Resource usage', resourceData);

      // Check for alerts
      this.checkAlerts(cpuUsage, memoryUsage, diskUsage);
      
      return resourceData;
    } catch (error) {
      logger.error('Error checking resources', error);
      return null;
    }
  }

  getCPUUsage() {
    try {
      const cpus = os.cpus();
      if (!cpus || cpus.length === 0) {
        return { usage: 0, cores: 0 };
      }

      let totalIdle = 0;
      let totalTick = 0;

      for (let i = 0; i < cpus.length; i++) {
        const cpu = cpus[i];
        for (const type in cpu.times) {
          totalTick += cpu.times[type];
        }
        totalIdle += cpu.times.idle;
      }

      const idle = totalIdle / cpus.length;
      const total = totalTick / cpus.length;

      // Calculate usage percentage
      const usage = 100 - Math.round((idle / total) * 100);

      return {
        usage: usage,
        cores: cpus.length
      };
    } catch (error) {
      logger.error('Error getting CPU usage', error);
      return { usage: 0, cores: 0 };
    }
  }

  getMemoryUsage() {
    try {
      const total = os.totalmem();
      const free = os.freemem();
      const used = total - free;
      const usage = Math.round((used / total) * 100);

      return {
        total: total,
        used: used,
        free: free,
        usage: usage
      };
    } catch (error) {
      logger.error('Error getting memory usage', error);
      return { total: 0, used: 0, free: 0, usage: 0 };
    }
  }

  getDiskUsage() {
    try {
      const total = os.totalmem();
      const free = os.freemem();
      const used = total - free;
      const usage = Math.round((used / total) * 100);

      return {
        total: total,
        used: used,
        free: free,
        usage: usage
      };
    } catch (error) {
      logger.error('Error getting disk usage', error);
      return { total: 0, used: 0, free: 0, usage: 0 };
    }
  }

  checkAlerts(cpu, memory, disk) {
    const alerts = [];

    if (cpu.usage > this.alertThresholds.cpu) {
      alerts.push(`CPU usage high: ${cpu.usage}%`);
    }

    if (memory.usage > this.alertThresholds.memory) {
      alerts.push(`Memory usage high: ${memory.usage}%`);
    }

    if (disk.usage > this.alertThresholds.disk) {
      alerts.push(`Disk usage high: ${disk.usage}%`);
    }

    if (alerts.length > 0) {
      logger.warn('Resource usage alerts', { alerts });
      // In a production environment, you might want to send alerts via email, Slack, etc.
    }
  }

  setAlertThresholds(thresholds) {
    this.alertThresholds = { ...this.alertThresholds, ...thresholds };
    logger.info('Alert thresholds updated', this.alertThresholds);
  }

  getAlertThresholds() {
    return this.alertThresholds;
  }

  // Get system information
  getSystemInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      uptime: os.uptime(),
      loadavg: os.loadavg(),
      totalmem: os.totalmem(),
      freemem: os.freemem(),
      cpus: os.cpus().length
    };
  }
}

module.exports = new ResourceMonitor();
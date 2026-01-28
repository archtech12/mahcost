const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

class Logger {
  constructor() {
    this.logFile = path.join(logsDir, 'app.log');
    this.errorFile = path.join(logsDir, 'error.log');
  }

  log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${level}: ${message}\n`;
    
    // Log to console
    console.log(logMessage.trim());
    
    // Log to file
    fs.appendFileSync(this.logFile, logMessage);
  }

  error(message, error = null) {
    const timestamp = new Date().toISOString();
    let logMessage = `[${timestamp}] ERROR: ${message}\n`;
    
    if (error) {
      logMessage += `Stack: ${error.stack || error}\n`;
    }
    
    // Log to console
    console.error(logMessage.trim());
    
    // Log to error file
    fs.appendFileSync(this.errorFile, logMessage);
  }

  warn(message) {
    this.log(message, 'WARN');
  }

  info(message) {
    this.log(message, 'INFO');
  }
}

module.exports = new Logger();
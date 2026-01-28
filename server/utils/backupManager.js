const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const logger = require('./logger');

class BackupManager {
  constructor() {
    this.backupDir = path.join(__dirname, '../backups');
    this.ensureBackupDirectory();
  }

  // Ensure backup directory exists
  ensureBackupDirectory() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
      logger.info(`Backup directory created: ${this.backupDir}`);
    }
  }

  // Backup environment variables
  backupEnvVars() {
    const envPath = path.join(__dirname, '../.env');
    const backupPath = path.join(this.backupDir, `.env.backup.${Date.now()}`);
    
    try {
      if (fs.existsSync(envPath)) {
        fs.copyFileSync(envPath, backupPath);
        logger.info(`Environment variables backed up to: ${backupPath}`);
        return { success: true, path: backupPath };
      } else {
        logger.warn('No .env file found to backup');
        return { success: false, message: 'No .env file found' };
      }
    } catch (error) {
      logger.error('Failed to backup environment variables', error);
      return { success: false, error: error.message };
    }
  }

  // Backup database (MongoDB)
  backupDatabase() {
    return new Promise((resolve) => {
      if (!process.env.MONGODB_URI) {
        logger.warn('MONGODB_URI not set, skipping database backup');
        return resolve({ success: false, message: 'MONGODB_URI not set' });
      }

      // Create backup filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(this.backupDir, `database-backup-${timestamp}`);
      
      // Extract database name from URI
      const dbName = this.extractDatabaseName(process.env.MONGODB_URI);
      
      // Build mongodump command
      const command = `mongodump --uri="${process.env.MONGODB_URI}" --out="${backupPath}"`;
      
      logger.info(`Starting database backup: ${command}`);
      
      exec(command, { timeout: 300000 }, (error, stdout, stderr) => {
        if (error) {
          logger.error('Database backup failed', { error, stderr });
          return resolve({ success: false, error: error.message, stderr });
        }
        
        logger.info(`Database backup completed: ${backupPath}`);
        resolve({ success: true, path: backupPath, dbName });
      });
    });
  }

  // Extract database name from MongoDB URI
  extractDatabaseName(uri) {
    try {
      const match = uri.match(/\/([^/?]+)(?:\?|$)/);
      return match ? match[1] : 'unknown';
    } catch (error) {
      return 'unknown';
    }
  }

  // List all backups
  listBackups() {
    try {
      const files = fs.readdirSync(this.backupDir);
      const backups = files
        .filter(file => file.includes('backup'))
        .map(file => {
          const stat = fs.statSync(path.join(this.backupDir, file));
          return {
            name: file,
            size: stat.size,
            modified: stat.mtime
          };
        })
        .sort((a, b) => b.modified - a.modified);
      
      return { success: true, backups };
    } catch (error) {
      logger.error('Failed to list backups', error);
      return { success: false, error: error.message };
    }
  }

  // Restore database from backup (use with caution!)
  restoreDatabase(backupPath) {
    return new Promise((resolve) => {
      if (!process.env.MONGODB_URI) {
        logger.warn('MONGODB_URI not set, skipping database restore');
        return resolve({ success: false, message: 'MONGODB_URI not set' });
      }

      if (!fs.existsSync(backupPath)) {
        logger.error(`Backup path does not exist: ${backupPath}`);
        return resolve({ success: false, message: 'Backup path does not exist' });
      }

      // Build mongorestore command
      const command = `mongorestore --uri="${process.env.MONGODB_URI}" "${backupPath}"`;
      
      logger.warn(`Starting database restore: ${command}`);
      console.warn(`WARNING: Restoring database from ${backupPath}`);
      console.warn('This will overwrite existing data. Continue? (Ctrl+C to cancel)');
      
      exec(command, { timeout: 300000 }, (error, stdout, stderr) => {
        if (error) {
          logger.error('Database restore failed', { error, stderr });
          return resolve({ success: false, error: error.message, stderr });
        }
        
        logger.info('Database restore completed');
        resolve({ success: true, stdout });
      });
    });
  }

  // Clean old backups (keep only last N backups)
  cleanOldBackups(keepCount = 5) {
    try {
      const files = fs.readdirSync(this.backupDir);
      const backupFiles = files
        .filter(file => file.includes('backup'))
        .map(file => ({
          name: file,
          path: path.join(this.backupDir, file),
          modified: fs.statSync(path.join(this.backupDir, file)).mtime
        }))
        .sort((a, b) => b.modified - a.modified);
      
      // Remove old backups
      const toRemove = backupFiles.slice(keepCount);
      toRemove.forEach(file => {
        try {
          fs.rmSync(file.path, { recursive: true, force: true });
          logger.info(`Removed old backup: ${file.name}`);
        } catch (error) {
          logger.error(`Failed to remove backup ${file.name}`, error);
        }
      });
      
      return { success: true, removed: toRemove.length };
    } catch (error) {
      logger.error('Failed to clean old backups', error);
      return { success: false, error: error.message };
    }
  }

  // Schedule regular backups
  scheduleBackups(intervalHours = 24) {
    // Run backup immediately
    this.performBackup();
    
    // Schedule recurring backups
    setInterval(() => {
      this.performBackup();
    }, intervalHours * 60 * 60 * 1000);
    
    logger.info(`Scheduled backups every ${intervalHours} hours`);
  }

  // Perform a complete backup
  async performBackup() {
    logger.info('Starting complete backup process');
    
    try {
      // Backup environment variables
      const envBackup = this.backupEnvVars();
      
      // Backup database
      const dbBackup = await this.backupDatabase();
      
      // Clean old backups
      const cleanResult = this.cleanOldBackups();
      
      logger.info('Backup process completed', { 
        envBackup: envBackup.success,
        dbBackup: dbBackup.success,
        cleaned: cleanResult.removed
      });
      
      return {
        success: true,
        envBackup,
        dbBackup,
        cleanResult
      };
    } catch (error) {
      logger.error('Backup process failed', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new BackupManager();
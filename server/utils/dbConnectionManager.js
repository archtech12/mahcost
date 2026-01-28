const mongoose = require('mongoose');
const logger = require('./logger');

class DatabaseConnectionManager {
  constructor() {
    this.connection = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 5000; // 5 seconds
    this.isConnected = false;
  }

  async connect(uri, options = {}) {
    const defaultOptions = {
      serverSelectionTimeoutMS: 10000, // 10 seconds
      connectTimeoutMS: 10000, // 10 seconds
      socketTimeoutMS: 45000, // 45 seconds
      maxPoolSize: 10, // Maintain up to 10 socket connections
      // Removed unsupported option: serverSelectionTryOnce
      useUnifiedTopology: true,
    };

    const connectionOptions = { ...defaultOptions, ...options };

    try {
      logger.info('Attempting to connect to MongoDB', { uri: uri.replace(/\/\/.*@/, '//****:****@') });
      this.connection = await mongoose.connect(uri, connectionOptions);
      this.isConnected = true;
      this.reconnectAttempts = 0; // Reset reconnect attempts on successful connection
      logger.info('MongoDB connected successfully');
      
      // Set up connection event listeners
      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        this.isConnected = false;
        this.handleDisconnection();
      });

      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error', err);
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected successfully');
        this.isConnected = true;
      });

      mongoose.connection.on('close', () => {
        logger.warn('MongoDB connection closed');
        this.isConnected = false;
      });

      return this.connection;
    } catch (error) {
      logger.error('MongoDB connection failed', error);
      throw error;
    }
  }

  async handleDisconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      logger.warn(`Attempting to reconnect to MongoDB (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${this.reconnectDelay}ms`);
      
      setTimeout(async () => {
        try {
          await this.reconnect();
        } catch (error) {
          logger.error('Reconnection attempt failed', error);
          this.handleDisconnection();
        }
      }, this.reconnectDelay);
    } else {
      logger.error('Maximum reconnection attempts reached. Database connection lost.');
      // In a production environment, you might want to shut down the application gracefully
      // process.exit(1);
    }
  }

  async reconnect() {
    try {
      await mongoose.connection.close();
      logger.info('Previous connection closed, attempting to reconnect...');
      await this.connect(process.env.MONGODB_URI);
      logger.info('MongoDB reconnected successfully');
    } catch (error) {
      logger.error('Failed to reconnect to MongoDB', error);
      throw error;
    }
  }

  getStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }

  async disconnect() {
    try {
      await mongoose.connection.close();
      this.isConnected = false;
      logger.info('MongoDB disconnected successfully');
    } catch (error) {
      logger.error('Error disconnecting from MongoDB', error);
      throw error;
    }
  }
}

module.exports = new DatabaseConnectionManager();
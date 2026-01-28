const axios = require('axios');
const Settings = require('../models/Settings');
const logger = require('../utils/logger');

class PaystackService {
  constructor() {
    this.isConfigured = false;
    this.httpClient = null;

    // Initialize with a placeholder, will be updated when settings are loaded
    this.secretKey = process.env.PAYSTACK_SECRET_KEY || 'your_paystack_secret_key';
    this.baseURL = 'https://api.paystack.co';

    // Check if secret key is properly configured
    if (!this.secretKey || this.secretKey === 'your_paystack_secret_key' || this.secretKey.length < 10) {
      if (process.env.NODE_ENV === 'production') {
        logger.error('❌ CRITICAL: Paystack secret key is missing in production!');
      } else {
        logger.warn('⚠️ Paystack secret key not configured. Payment features disabled.');
      }
      this.isConfigured = false;
    } else {
      this.isConfigured = true;
    }

    // Only create HTTP client if properly configured
    if (this.isConfigured) {
      try {
        this.httpClient = axios.create({
          baseURL: this.baseURL,
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000 // 10 second timeout
        });
        logger.info('✅ Paystack service configured successfully');
        console.log('✅ Paystack service configured successfully');
      } catch (error) {
        logger.error('❌ Error creating Paystack HTTP client', error);
        console.error('❌ Error creating Paystack HTTP client:', error.message);
        this.isConfigured = false;
      }
    }
  }

  // Method to update configuration from database settings
  async updateConfiguration() {
    try {
      logger.info('Updating Paystack configuration from database...');
      console.log('Updating Paystack configuration from database...');
      const settings = await Settings.getOrCreate();
      logger.info('Settings retrieved', { paystackConfig: settings.paystackConfig });
      console.log('Settings retrieved:', settings.paystackConfig);

      if (settings.paystackConfig && settings.paystackConfig.secretKey) {
        this.secretKey = settings.paystackConfig.secretKey;
        logger.info('Paystack secret key set from database');
        console.log('Paystack secret key set from database');

        // Check if secret key is properly configured
        if (this.secretKey && this.secretKey !== 'your_paystack_secret_key' && this.secretKey.length >= 10) {
          // Recreate HTTP client with new configuration
          this.httpClient = axios.create({
            baseURL: this.baseURL,
            headers: {
              Authorization: `Bearer ${this.secretKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000 // 10 second timeout
          });
          this.isConfigured = true;
          logger.info('✅ Paystack service reconfigured successfully with database settings');
          console.log('✅ Paystack service reconfigured successfully with database settings');
        } else {
          this.isConfigured = false;
          logger.warn('⚠️ Paystack secret key from database not properly configured');
          console.warn('⚠️ Paystack secret key from database not properly configured');
        }
      } else {
        logger.info('No Paystack config found in database settings');
        console.log('No Paystack config found in database settings');
      }
    } catch (error) {
      logger.error('❌ Error updating Paystack configuration from database', error);
      console.error('❌ Error updating Paystack configuration from database:', error.message);
    }
  }

  // Initialize a transaction
  async initializeTransaction(email, amount, reference, metadata = {}) {
    // Return error if not properly configured
    if (!this.isConfigured) {
      logger.warn('Paystack service not properly configured for transaction initialization');
      return {
        success: false,
        error: 'Paystack service not properly configured. Please check your PAYSTACK_SECRET_KEY in the admin settings.'
      };
    }

    try {
      // Convert amount to kobo (smallest currency unit)
      const amountInKobo = Math.round(amount * 100);

      logger.info('Initializing Paystack transaction', { email, amount: amountInKobo, reference });
      const response = await this.httpClient.post('/transaction/initialize', {
        email,
        amount: amountInKobo,
        reference,
        callback_url: `${process.env.CLIENT_URL}/payment-verify`,
        metadata
      });

      logger.info('Paystack transaction initialized successfully', { reference });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      logger.error('Paystack initialization error', {
        message: error.response?.data || error.message,
        reference
      });
      console.error('Paystack initialization error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to initialize transaction with Paystack'
      };
    }
  }

  // Verify a transaction
  async verifyTransaction(reference) {
    // Return error if not properly configured
    if (!this.isConfigured) {
      logger.warn('Paystack service not properly configured for transaction verification');
      return {
        success: false,
        error: 'Paystack service not properly configured'
      };
    }

    try {
      logger.info('Verifying Paystack transaction', { reference });
      const response = await this.httpClient.get(`/transaction/verify/${reference}`);

      logger.info('Paystack transaction verified successfully', { reference });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      logger.error('Paystack verification error', {
        message: error.response?.data || error.message,
        reference
      });
      console.error('Paystack verification error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to verify transaction'
      };
    }
  }

  // Create a payment plan (for future subscription models)
  async createPlan(name, amount, interval, description = '') {
    // Return error if not properly configured
    if (!this.isConfigured) {
      logger.warn('Paystack service not properly configured for plan creation');
      return {
        success: false,
        error: 'Paystack service not properly configured'
      };
    }

    try {
      const amountInKobo = Math.round(amount * 100);

      logger.info('Creating Paystack plan', { name, amount: amountInKobo, interval });
      const response = await this.httpClient.post('/plan', {
        name,
        amount: amountInKobo,
        interval,
        description
      });

      logger.info('Paystack plan created successfully', { name });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      logger.error('Paystack plan creation error', {
        message: error.response?.data || error.message,
        name
      });
      console.error('Paystack plan creation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create plan'
      };
    }
  }

  // Check account balance
  async getBalance() {
    // Return error if not properly configured
    if (!this.isConfigured) {
      logger.warn('Paystack service not properly configured for balance check');
      return {
        success: false,
        error: 'Paystack service not properly configured'
      };
    }

    try {
      logger.info('Checking Paystack balance');
      const response = await this.httpClient.get('/balance');

      logger.info('Paystack balance checked successfully');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      logger.error('Paystack balance check error', {
        message: error.response?.data || error.message
      });
      console.error('Paystack balance check error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to check balance'
      };
    }
  }
}

// Add error handling for service initialization
let paystackServiceInstance;
try {
  paystackServiceInstance = new PaystackService();

  // Update configuration from database settings
  setTimeout(async () => {
    await paystackServiceInstance.updateConfiguration();
  }, 1000);
} catch (error) {
  logger.error('❌ Critical error initializing Paystack service', error);
  console.error('❌ Critical error initializing Paystack service:', error.message);
  // Create a fallback service
  paystackServiceInstance = {
    isConfigured: false,
    initializeTransaction: async () => ({
      success: false,
      error: 'Paystack service initialization failed'
    }),
    verifyTransaction: async () => ({
      success: false,
      error: 'Paystack service initialization failed'
    }),
    createPlan: async () => ({
      success: false,
      error: 'Paystack service initialization failed'
    }),
    getBalance: async () => ({
      success: false,
      error: 'Paystack service initialization failed'
    }),
    updateConfiguration: async () => { }
  };
}

module.exports = paystackServiceInstance;
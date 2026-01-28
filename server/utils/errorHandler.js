const logger = require('./logger');

class ErrorHandler {
  static handle(error, req = null, res = null, next = null) {
    // Log the error with context
    const errorContext = {
      message: error.message,
      stack: error.stack,
      name: error.name
    };

    if (req) {
      errorContext.url = req.url;
      errorContext.method = req.method;
      errorContext.headers = req.headers;
      errorContext.ip = req.ip;
    }

    logger.error('Application error', errorContext);

    // If this is an Express error handler
    if (res) {
      // Handle specific error types
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          status: 'error',
          message: 'Validation Error',
          details: error.message
        });
      }

      if (error.name === 'MongoError' || error.name === 'MongooseError') {
        return res.status(500).json({
          status: 'error',
          message: 'Database Error',
          details: error.message
        });
      }

      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          status: 'error',
          message: 'Authentication Error',
          details: error.message
        });
      }

      // Generic error response
      return res.status(500).json({
        status: 'error',
        message: 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { details: error.message })
      });
    }

    // If not an Express error, just log it
    console.error('Unhandled error:', error);
  }

  static async handleAsync(asyncFunction, req, res, next) {
    try {
      await asyncFunction(req, res, next);
    } catch (error) {
      this.handle(error, req, res, next);
    }
  }
}

module.exports = ErrorHandler;
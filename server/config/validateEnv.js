const REQUIRED_IN_PROD = [
  // 'MONGODB_URI', // optional if using local default
  'CLIENT_URL',
];

function validateEnv() {
  const isProd = process.env.NODE_ENV === 'production';
  const warnings = [];
  const infoMessages = [];

  if (isProd) {
    for (const key of REQUIRED_IN_PROD) {
      if (!process.env[key]) {
        warnings.push(`Missing required env var in production: ${key}`);
      }
    }
  }

  // Email config is optional; we run in demo mode when missing
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    warnings.push('Email credentials not found. Email service will run in demo mode.');
  } else if (process.env.EMAIL_PASS === 'your_app_password' || process.env.EMAIL_USER === 'your_email@gmail.com') {
    warnings.push('Email credentials are using placeholder values. Email service will run in demo mode.');
  } else {
    infoMessages.push('✅ Email service configured with credentials');
  }

  // Paystack keys
  if (!process.env.PAYSTACK_SECRET_KEY) {
    warnings.push('PAYSTACK_SECRET_KEY not set. Payments may fail in production.');
  } else if (process.env.PAYSTACK_SECRET_KEY === 'your_paystack_secret_key' || process.env.PAYSTACK_SECRET_KEY.length < 10) {
    warnings.push('PAYSTACK_SECRET_KEY is using placeholder value. Payment features will be disabled.');
  } else {
    if (process.env.PAYSTACK_SECRET_KEY.startsWith('sk_test_')) {
      infoMessages.push('ℹ️ Using Paystack test keys. Payment features enabled in test mode.');
    } else if (process.env.PAYSTACK_SECRET_KEY.startsWith('sk_')) {
      infoMessages.push('✅ Paystack secret key configured. Payment features enabled.');
    }
  }

  if (warnings.length) {
    console.warn('\n=== Environment Validation Warnings ===');
    for (const w of warnings) console.warn(`- ${w}`);
    console.warn('======================================\n');
  } else {
    console.log('✅ Environment variables validated');
  }
  
  if (infoMessages.length) {
    for (const msg of infoMessages) console.log(msg);
  }
  
  // Additional validation for critical services
  try {
    // Validate MongoDB URI format if provided
    if (process.env.MONGODB_URI) {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
        console.warn('⚠️ MongoDB URI format may be invalid. Should start with mongodb:// or mongodb+srv://');
      }
    }
    
    // Validate email format if provided
    if (process.env.EMAIL_USER) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(process.env.EMAIL_USER)) {
        console.warn('⚠️ EMAIL_USER does not appear to be a valid email address');
      }
    }
    
    // Validate Paystack public key if provided
    if (process.env.PAYSTACK_PUBLIC_KEY) {
      if (process.env.PAYSTACK_PUBLIC_KEY.startsWith('pk_test_')) {
        console.log('ℹ️ Using Paystack test public key.');
      } else if (process.env.PAYSTACK_PUBLIC_KEY.startsWith('pk_')) {
        console.log('✅ Paystack public key configured.');
      }
    }
  } catch (error) {
    console.warn('⚠️ Non-critical validation error:', error.message);
  }
}

module.exports = { validateEnv };
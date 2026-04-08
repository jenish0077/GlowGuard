require('dotenv').config();

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET,
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  
  // Email
  emailHost: process.env.EMAIL_HOST,
  emailPort: parseInt(process.env.EMAIL_PORT),
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS,
  
  // Database
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-app',
  
  // JWT
  jwtExpire: process.env.JWT_EXPIRE || '7d'
};

// Validate required env variables
const requiredEnv = ['JWT_SECRET', 'GOOGLE_CLIENT_ID'];
const missingEnv = requiredEnv.filter(env => !process.env[env]);

if (missingEnv.length > 0) {
  console.warn('⚠️  Missing environment variables:', missingEnv.join(', '));
}

module.exports = config;
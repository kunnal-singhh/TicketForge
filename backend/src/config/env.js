const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri:
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/spotlock?replicaSet=rs0&directConnection=true',
  mongodbTestUri:
    process.env.MONGODB_TEST_URI ||
    'mongodb://localhost:27017/spotlock_test?replicaSet=rs0&directConnection=true',
  jwtSecret: process.env.JWT_SECRET || 'spotlock-dev-jwt-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

module.exports = env;

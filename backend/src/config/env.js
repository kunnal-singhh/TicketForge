const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isTest = process.env.NODE_ENV === 'test';

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  get mongodbUri() {
    return requireEnv('MONGODB_URI');
  },
  get mongodbTestUri() {
    return requireEnv('MONGODB_TEST_URI');
  },
  jwtSecret: isTest
    ? process.env.JWT_SECRET || 'test-only-ephemeral-secret'
    : requireEnv('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || false,
};

module.exports = env;

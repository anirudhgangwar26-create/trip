import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production') {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is required in production');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
}

export const env = Object.freeze({
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quizpulse_db',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_change_this_in_production_32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'qp_token',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  seedAdminName: process.env.SEED_ADMIN_NAME || 'Platform Administrator',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@quizpulse.edu',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
});

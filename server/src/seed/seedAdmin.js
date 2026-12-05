import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { USER_ROLES } from '../config/constants.js';
import User from '../models/User.js';
import { hashPassword } from '../services/passwordService.js';
import { logger } from '../utils/logger.js';

export async function seedPlatformAdmin() {
  const existing = await User.findOne({ email: env.seedAdminEmail.toLowerCase() });
  if (existing) {
    logger.info(`Platform Admin already exists: ${existing.email}`);
    return existing;
  }

  const passwordHash = await hashPassword(env.seedAdminPassword);
  const admin = await User.create({
    name: env.seedAdminName,
    email: env.seedAdminEmail.toLowerCase(),
    password: passwordHash,
    role: USER_ROLES.ADMIN,
    schoolId: null,
    mustChangePassword: false,
    isActive: true,
    department: 'Platform Operations',
  });

  logger.info(`Seeded Platform Admin -> Email: ${admin.email} | Password: ${env.seedAdminPassword}`);
  return admin;
}

if (process.argv[1] && process.argv[1].endsWith('seedAdmin.js')) {
  connectDB()
    .then(() => seedPlatformAdmin())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error('seedAdmin failed', { message: err.message });
      process.exit(1);
    });
}

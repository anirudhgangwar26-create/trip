import AuditLog from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

export async function logAudit({
  userId = null,
  action,
  entity,
  entityId = null,
  schoolId = null,
  details = {},
  req = null,
}) {
  try {
    const ipAddress =
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      '';

    await AuditLog.create({
      userId,
      action,
      entity,
      entityId,
      schoolId,
      details,
      ipAddress,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.warn('Failed to write audit log', { message: error.message, action, entity });
  }
}

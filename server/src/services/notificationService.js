import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { USER_ROLES } from '../config/constants.js';

export async function createNotification({
  userId,
  schoolId = null,
  title,
  message,
  type,
  relatedQuizId = null,
}) {
  return Notification.create({
    userId,
    schoolId,
    title,
    message,
    type,
    relatedQuizId,
    isRead: false,
  });
}

export async function createBulkNotifications({
  userIds,
  schoolId = null,
  title,
  message,
  type,
  relatedQuizId = null,
}) {
  if (!userIds || userIds.length === 0) {
    return [];
  }

  const docs = userIds.map((userId) => ({
    userId,
    schoolId,
    title,
    message,
    type,
    relatedQuizId,
    isRead: false,
  }));

  return Notification.insertMany(docs, { ordered: false });
}

export async function notifyStudentsInClasses({
  schoolId,
  classIds,
  title,
  message,
  type,
  relatedQuizId = null,
}) {
  if (!classIds || classIds.length === 0) {
    return [];
  }

  const students = await User.find({
    schoolId,
    role: USER_ROLES.STUDENT,
    classId: { $in: classIds },
    isActive: true,
  }).select('_id');

  const userIds = students.map((s) => s._id);
  return createBulkNotifications({
    userIds,
    schoolId,
    title,
    message,
    type,
    relatedQuizId,
  });
}

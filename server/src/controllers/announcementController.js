import {
  ANNOUNCEMENT_SCOPE,
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  NOTIFICATION_TYPES,
  USER_ROLES,
} from '../config/constants.js';
import Announcement from '../models/Announcement.js';
import Class from '../models/Class.js';
import User from '../models/User.js';
import { createBulkNotifications, notifyStudentsInClasses } from '../services/notificationService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listAnnouncements = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));
  const now = new Date();

  let filter = {};

  if (req.user.role === USER_ROLES.ADMIN) {
    if (req.query.scope) filter.scope = req.query.scope;
  } else if (req.user.role === USER_ROLES.SCHOOL_ADMIN) {
    filter = {
      $or: [
        { scope: ANNOUNCEMENT_SCOPE.PLATFORM, isActive: true },
        { schoolId: req.schoolId },
      ],
    };
  } else if (req.user.role === USER_ROLES.TEACHER) {
    filter = {
      $or: [
        { scope: ANNOUNCEMENT_SCOPE.PLATFORM, isActive: true },
        { schoolId: req.schoolId, scope: ANNOUNCEMENT_SCOPE.SCHOOL, isActive: true },
        { schoolId: req.schoolId, createdBy: req.user._id },
      ],
    };
  } else {
    // Student: active platform, whole-school, and their own class announcements within publish window
    filter = {
      isActive: true,
      publishAt: { $lte: now },
      $and: [
        { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
        {
          $or: [
            { scope: ANNOUNCEMENT_SCOPE.PLATFORM },
            { schoolId: req.schoolId, scope: ANNOUNCEMENT_SCOPE.SCHOOL },
            ...(req.user.classId
              ? [{ schoolId: req.schoolId, scope: ANNOUNCEMENT_SCOPE.CLASS, classIds: req.user.classId }]
              : []),
          ],
        },
      ],
    };
  }

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .populate('createdBy', 'name role')
      .populate('classIds', 'className division')
      .sort({ publishAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Announcement.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, items, 'Announcements fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, classIds = [], priority, publishAt, expiresAt } = req.body;
  let scope = req.body.scope;

  if (req.user.role === USER_ROLES.ADMIN) {
    scope = ANNOUNCEMENT_SCOPE.PLATFORM;
  } else if (req.user.role === USER_ROLES.SCHOOL_ADMIN) {
    scope = classIds.length > 0 ? ANNOUNCEMENT_SCOPE.CLASS : ANNOUNCEMENT_SCOPE.SCHOOL;
  } else if (req.user.role === USER_ROLES.TEACHER) {
    scope = ANNOUNCEMENT_SCOPE.CLASS;
    if (classIds.length === 0) {
      throw new ApiError(400, 'Teachers must select at least one target class.');
    }
  }

  if (scope === ANNOUNCEMENT_SCOPE.CLASS) {
    const validClassCount = await Class.countDocuments({
      _id: { $in: classIds },
      schoolId: req.schoolId,
    });
    if (validClassCount !== classIds.length) {
      throw new ApiError(400, 'One or more target classes do not belong to your school.');
    }
  }

  const announcement = await Announcement.create({
    title,
    content,
    createdBy: req.user._id,
    classIds: scope === ANNOUNCEMENT_SCOPE.CLASS ? classIds : [],
    priority,
    scope,
    schoolId: scope === ANNOUNCEMENT_SCOPE.PLATFORM ? null : req.schoolId,
    publishAt: publishAt || new Date(),
    expiresAt: expiresAt || null,
    isActive: true,
  });

  if (scope === ANNOUNCEMENT_SCOPE.CLASS) {
    await notifyStudentsInClasses({
      schoolId: req.schoolId,
      classIds,
      title: `Announcement: ${title}`,
      message: content.slice(0, 140),
      type: NOTIFICATION_TYPES.ANNOUNCEMENT,
    });
  } else if (scope === ANNOUNCEMENT_SCOPE.SCHOOL) {
    const schoolUsers = await User.find({
      schoolId: req.schoolId,
      isActive: true,
      _id: { $ne: req.user._id },
    }).select('_id');
    await createBulkNotifications({
      userIds: schoolUsers.map((u) => u._id),
      schoolId: req.schoolId,
      title: `School Announcement: ${title}`,
      message: content.slice(0, 140),
      type: NOTIFICATION_TYPES.ANNOUNCEMENT,
    });
  }

  res.status(201).json(new ApiResponse(201, announcement, 'Announcement created successfully'));
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  if (req.user.role !== USER_ROLES.ADMIN) {
    if (String(announcement.schoolId) !== String(req.schoolId)) {
      throw new ApiError(403, 'Cross-school access forbidden.');
    }
    if (
      req.user.role === USER_ROLES.TEACHER &&
      String(announcement.createdBy) !== String(req.user._id)
    ) {
      throw new ApiError(403, 'Teachers can only edit their own announcements.');
    }
  }

  Object.assign(announcement, req.body);
  await announcement.save();

  res.status(200).json(new ApiResponse(200, announcement, 'Announcement updated successfully'));
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  if (req.user.role !== USER_ROLES.ADMIN) {
    if (String(announcement.schoolId) !== String(req.schoolId)) {
      throw new ApiError(403, 'Cross-school access forbidden.');
    }
    if (
      req.user.role === USER_ROLES.TEACHER &&
      String(announcement.createdBy) !== String(req.user._id)
    ) {
      throw new ApiError(403, 'Teachers can only delete their own announcements.');
    }
  }

  await announcement.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Announcement deleted successfully'));
});

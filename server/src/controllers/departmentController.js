import Department from '../models/Department.js';
import Year from '../models/Year.js';
import { logAudit } from '../services/auditService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDepartments = asyncHandler(async (req, res) => {
  const filter = { schoolId: req.schoolId };
  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.search) {
    const search = req.query.search.trim();
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
    ];
  }

  const departments = await Department.find(filter).sort({ name: 1 });
  res.status(200).json(new ApiResponse(200, departments, 'Departments fetched successfully'));
});

export const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create({
    schoolId: req.schoolId,
    name: req.body.name,
    code: req.body.code.toUpperCase(),
  });

  await logAudit({
    userId: req.user._id,
    action: 'CREATE',
    entity: 'Department',
    entityId: department._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(201).json(new ApiResponse(201, department, 'Department created successfully'));
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    req.body,
    { new: true, runValidators: true }
  );

  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  await logAudit({
    userId: req.user._id,
    action: 'UPDATE',
    entity: 'Department',
    entityId: department._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(200).json(new ApiResponse(200, department, 'Department updated successfully'));
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const hasYears = await Year.exists({ departmentId: req.params.id, schoolId: req.schoolId });
  if (hasYears) {
    throw new ApiError(400, 'Remove linked academic years before deleting this department.');
  }

  const deleted = await Department.findOneAndDelete({
    _id: req.params.id,
    schoolId: req.schoolId,
  });
  if (!deleted) {
    throw new ApiError(404, 'Department not found.');
  }

  await logAudit({
    userId: req.user._id,
    action: 'DELETE',
    entity: 'Department',
    entityId: deleted._id,
    schoolId: req.schoolId,
    req,
  });

  res.status(200).json(new ApiResponse(200, null, 'Department deleted successfully'));
});

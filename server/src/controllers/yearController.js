import Department from '../models/Department.js';
import Division from '../models/Division.js';
import Year from '../models/Year.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listYears = asyncHandler(async (req, res) => {
  const filter = { schoolId: req.schoolId };
  if (req.query.departmentId) {
    filter.departmentId = req.query.departmentId;
  }

  const years = await Year.find(filter)
    .populate('departmentId', 'name code')
    .sort({ order: 1, name: 1 });

  res.status(200).json(new ApiResponse(200, years, 'Years fetched successfully'));
});

export const createYear = asyncHandler(async (req, res) => {
  const department = await Department.findOne({
    _id: req.body.departmentId,
    schoolId: req.schoolId,
  });
  if (!department) {
    throw new ApiError(404, 'Department not found in your school.');
  }

  const year = await Year.create({
    schoolId: req.schoolId,
    departmentId: department._id,
    name: req.body.name,
    order: req.body.order,
  });

  res.status(201).json(new ApiResponse(201, year, 'Academic year created successfully'));
});

export const updateYear = asyncHandler(async (req, res) => {
  const year = await Year.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!year) {
    throw new ApiError(404, 'Academic year not found.');
  }
  res.status(200).json(new ApiResponse(200, year, 'Academic year updated successfully'));
});

export const deleteYear = asyncHandler(async (req, res) => {
  const hasDivisions = await Division.exists({ yearId: req.params.id, schoolId: req.schoolId });
  if (hasDivisions) {
    throw new ApiError(400, 'Remove linked divisions before deleting this year.');
  }

  const deleted = await Year.findOneAndDelete({ _id: req.params.id, schoolId: req.schoolId });
  if (!deleted) {
    throw new ApiError(404, 'Academic year not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'Academic year deleted successfully'));
});

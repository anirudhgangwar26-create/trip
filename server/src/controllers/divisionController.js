import Class from '../models/Class.js';
import Division from '../models/Division.js';
import Year from '../models/Year.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDivisions = asyncHandler(async (req, res) => {
  const filter = { schoolId: req.schoolId };
  if (req.query.yearId) {
    filter.yearId = req.query.yearId;
  }

  const divisions = await Division.find(filter)
    .populate({
      path: 'yearId',
      select: 'name order departmentId',
      populate: { path: 'departmentId', select: 'name code' },
    })
    .sort({ name: 1 });

  res.status(200).json(new ApiResponse(200, divisions, 'Divisions fetched successfully'));
});

export const createDivision = asyncHandler(async (req, res) => {
  const year = await Year.findOne({ _id: req.body.yearId, schoolId: req.schoolId });
  if (!year) {
    throw new ApiError(404, 'Year not found in your school.');
  }

  const division = await Division.create({
    schoolId: req.schoolId,
    yearId: year._id,
    name: req.body.name.toUpperCase(),
  });

  res.status(201).json(new ApiResponse(201, division, 'Division created successfully'));
});

export const updateDivision = asyncHandler(async (req, res) => {
  const division = await Division.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    { name: req.body.name.toUpperCase() },
    { new: true, runValidators: true }
  );
  if (!division) {
    throw new ApiError(404, 'Division not found.');
  }
  res.status(200).json(new ApiResponse(200, division, 'Division updated successfully'));
});

export const deleteDivision = asyncHandler(async (req, res) => {
  const hasClasses = await Class.exists({ divisionId: req.params.id, schoolId: req.schoolId });
  if (hasClasses) {
    throw new ApiError(400, 'Remove linked classes before deleting this division.');
  }

  const deleted = await Division.findOneAndDelete({ _id: req.params.id, schoolId: req.schoolId });
  if (!deleted) {
    throw new ApiError(404, 'Division not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'Division deleted successfully'));
});

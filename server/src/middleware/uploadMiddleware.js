import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const storage = multer.memoryStorage();

function csvFileFilter(_req, file, cb) {
  const isCsvMime =
    file.mimetype === 'text/csv' ||
    file.mimetype === 'application/vnd.ms-excel' ||
    file.mimetype === 'text/plain';
  const isCsvExt = file.originalname.toLowerCase().endsWith('.csv');

  if (isCsvMime || isCsvExt) {
    return cb(null, true);
  }
  return cb(new ApiError(400, 'Only .csv files are accepted for bulk upload.'));
}

export const uploadCsv = multer({
  storage,
  fileFilter: csvFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

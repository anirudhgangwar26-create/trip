import { ApiError } from '../utils/ApiError.js';

export function validate(schemas) {
  return function validateRequest(req, _res, next) {
    const errors = [];

    for (const target of ['params', 'query', 'body']) {
      if (schemas[target]) {
        const result = schemas[target].safeParse(req[target]);
        if (!result.success) {
          for (const issue of result.error.issues) {
            errors.push({
              location: target,
              field: issue.path.join('.') || target,
              message: issue.message,
            });
          }
        } else {
          req[target] = result.data;
        }
      }
    }

    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }

    return next();
  };
}

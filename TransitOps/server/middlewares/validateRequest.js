import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path,
      message: item.msg,
      value: item.value,
    }));

    return next(new AppError('Validation failed', 400, errors));
  }

  return next();
};

export default validateRequest;

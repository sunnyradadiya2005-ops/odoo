import { body, param, query } from 'express-validator';
import { DRIVER_STATUSES } from '../utils/constants.js';

export const createDriverValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2–100 characters'),
  body('licenseNumber')
    .trim()
    .notEmpty()
    .withMessage('License number is required')
    .isLength({ min: 5, max: 40 })
    .withMessage('License number must be 5–40 characters')
    .matches(/^[A-Za-z0-9\-/\s]+$/)
    .withMessage('License number contains invalid characters'),
  body('licenseCategory')
    .trim()
    .notEmpty()
    .withMessage('License category is required')
    .isLength({ max: 20 })
    .withMessage('License category is too long'),
  body('licenseExpiry')
    .notEmpty()
    .withMessage('License expiry date is required')
    .isISO8601()
    .withMessage('License expiry must be a valid date'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .isLength({ min: 7, max: 20 })
    .withMessage('Phone must be 7–20 characters'),
  body('safetyScore')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Safety score must be between 0 and 100'),
  body('status')
    .optional()
    .isIn(Object.values(DRIVER_STATUSES))
    .withMessage('Invalid driver status'),
];

export const updateDriverValidator = [
  param('id').notEmpty().withMessage('Driver id is required'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('licenseNumber')
    .optional()
    .trim()
    .isLength({ min: 5, max: 40 })
    .withMessage('License number must be 5–40 characters'),
  body('licenseCategory')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('License category cannot be empty'),
  body('licenseExpiry')
    .optional()
    .isISO8601()
    .withMessage('License expiry must be a valid date'),
  body('phone').optional().trim().isLength({ min: 7, max: 20 }).withMessage('Invalid phone'),
  body('safetyScore')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Safety score must be between 0 and 100'),
  body('status')
    .optional()
    .isIn(Object.values(DRIVER_STATUSES))
    .withMessage('Invalid driver status'),
];

export const driverIdValidator = [param('id').notEmpty().withMessage('Driver id is required')];

export const listDriversValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1–100'),
  query('status')
    .optional()
    .isIn(Object.values(DRIVER_STATUSES))
    .withMessage('Invalid status filter'),
  query('licenseExpired')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('licenseExpired must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'name', 'licenseExpiry', 'safetyScore', 'status'])
    .withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('sortOrder must be asc or desc'),
];

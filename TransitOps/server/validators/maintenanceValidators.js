import { body, param, query } from 'express-validator';
import { MAINTENANCE_STATUSES } from '../utils/constants.js';

const maintenanceTypes = [
  'ROUTINE',
  'REPAIR',
  'INSPECTION',
  'EMERGENCY',
  'TIRE',
  'ENGINE',
  'BODY',
  'OTHER',
];

export const createMaintenanceValidator = [
  body('vehicleId').notEmpty().withMessage('Vehicle is required'),
  body('maintenanceType')
    .optional()
    .isIn(maintenanceTypes)
    .withMessage('Invalid maintenance type'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description is too long'),
  body('cost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Cost cannot be negative'),
  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
];

export const updateMaintenanceValidator = [
  param('id').notEmpty().withMessage('Maintenance id is required'),
  body('maintenanceType')
    .optional()
    .isIn(maintenanceTypes)
    .withMessage('Invalid maintenance type'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty'),
  body('cost').optional().isFloat({ min: 0 }).withMessage('Cost cannot be negative'),
  body('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  body('endDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('End date must be a valid date'),
];

export const maintenanceIdValidator = [
  param('id').notEmpty().withMessage('Maintenance id is required'),
];

export const listMaintenanceValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status')
    .optional()
    .isIn(Object.values(MAINTENANCE_STATUSES))
    .withMessage('Invalid status filter'),
  query('maintenanceType')
    .optional()
    .isIn(maintenanceTypes)
    .withMessage('Invalid type filter'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'startDate', 'endDate', 'cost', 'status'])
    .withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

import { body, param, query } from 'express-validator';

export const createFuelValidator = [
  body('vehicleId').notEmpty().withMessage('Vehicle is required'),
  body('tripId').optional({ nullable: true }).isString(),
  body('liters').notEmpty().withMessage('Liters is required').isFloat({ gt: 0 }).withMessage('Liters must be > 0'),
  body('cost').notEmpty().withMessage('Cost is required').isFloat({ min: 0 }).withMessage('Cost cannot be negative'),
  body('date').optional().isISO8601().withMessage('Invalid date'),
  body('odometer').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Odometer cannot be negative'),
];

export const updateFuelValidator = [
  param('id').notEmpty().withMessage('Fuel log id is required'),
  body('vehicleId').optional().notEmpty(),
  body('tripId').optional({ nullable: true }),
  body('liters').optional().isFloat({ gt: 0 }),
  body('cost').optional().isFloat({ min: 0 }),
  body('date').optional().isISO8601(),
  body('odometer').optional({ nullable: true }).isFloat({ min: 0 }),
];

export const fuelIdValidator = [param('id').notEmpty().withMessage('Fuel log id is required')];

export const listFuelValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('sortBy').optional().isIn(['date', 'cost', 'liters', 'createdAt']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

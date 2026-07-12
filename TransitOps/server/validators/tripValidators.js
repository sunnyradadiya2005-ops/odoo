import { body, param, query } from 'express-validator';
import { TRIP_STATUSES } from '../utils/constants.js';

export const createTripValidator = [
  body('vehicleId').notEmpty().withMessage('Vehicle is required'),
  body('driverId').notEmpty().withMessage('Driver is required'),
  body('source')
    .trim()
    .notEmpty()
    .withMessage('Source is required')
    .isLength({ max: 150 })
    .withMessage('Source is too long'),
  body('destination')
    .trim()
    .notEmpty()
    .withMessage('Destination is required')
    .isLength({ max: 150 })
    .withMessage('Destination is too long'),
  body('cargoWeight')
    .notEmpty()
    .withMessage('Cargo weight is required')
    .isFloat({ gt: 0 })
    .withMessage('Cargo weight must be greater than 0'),
  body('plannedDistance')
    .notEmpty()
    .withMessage('Planned distance is required')
    .isFloat({ gt: 0 })
    .withMessage('Planned distance must be greater than 0'),
  body('notes').optional({ nullable: true }).isLength({ max: 1000 }),
];

export const updateTripValidator = [
  param('id').notEmpty().withMessage('Trip id is required'),
  body('vehicleId').optional().notEmpty().withMessage('Vehicle cannot be empty'),
  body('driverId').optional().notEmpty().withMessage('Driver cannot be empty'),
  body('source').optional().trim().notEmpty().withMessage('Source cannot be empty'),
  body('destination').optional().trim().notEmpty().withMessage('Destination cannot be empty'),
  body('cargoWeight').optional().isFloat({ gt: 0 }).withMessage('Cargo weight must be > 0'),
  body('plannedDistance')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Planned distance must be > 0'),
  body('notes').optional({ nullable: true }).isLength({ max: 1000 }),
];

export const completeTripValidator = [
  param('id').notEmpty().withMessage('Trip id is required'),
  body('actualDistance')
    .notEmpty()
    .withMessage('Actual distance is required')
    .isFloat({ gt: 0 })
    .withMessage('Actual distance must be greater than 0'),
  body('fuelConsumed')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Fuel consumed cannot be negative'),
  body('notes').optional({ nullable: true }).isLength({ max: 1000 }),
];

export const tripIdValidator = [param('id').notEmpty().withMessage('Trip id is required')];

export const listTripsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status')
    .optional()
    .isIn(Object.values(TRIP_STATUSES))
    .withMessage('Invalid status filter'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'dispatchDate', 'completionDate', 'status', 'plannedDistance'])
    .withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

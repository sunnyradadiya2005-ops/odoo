import { body, param, query } from 'express-validator';
import { VEHICLE_STATUSES } from '../utils/constants.js';

const vehicleTypes = ['TRUCK', 'VAN', 'TRAILER', 'BUS', 'PICKUP', 'TANKER', 'OTHER'];

export const createVehicleValidator = [
  body('registrationNumber')
    .trim()
    .notEmpty()
    .withMessage('Registration number is required')
    .isLength({ min: 3, max: 30 })
    .withMessage('Registration number must be 3–30 characters')
    .matches(/^[A-Za-z0-9\- ]+$/)
    .withMessage('Registration number contains invalid characters'),
  body('vehicleName')
    .trim()
    .notEmpty()
    .withMessage('Vehicle name is required')
    .isLength({ max: 100 })
    .withMessage('Vehicle name is too long'),
  body('vehicleModel')
    .trim()
    .notEmpty()
    .withMessage('Vehicle model is required')
    .isLength({ max: 100 })
    .withMessage('Vehicle model is too long'),
  body('vehicleType')
    .optional()
    .isIn(vehicleTypes)
    .withMessage('Invalid vehicle type'),
  body('capacity')
    .notEmpty()
    .withMessage('Capacity is required')
    .isFloat({ gt: 0 })
    .withMessage('Capacity must be greater than 0'),
  body('odometer')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Odometer cannot be negative'),
  body('acquisitionCost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Acquisition cost cannot be negative'),
  body('status')
    .optional()
    .isIn(Object.values(VEHICLE_STATUSES))
    .withMessage('Invalid vehicle status'),
  body('region')
    .trim()
    .notEmpty()
    .withMessage('Region is required')
    .isLength({ max: 100 })
    .withMessage('Region is too long'),
];

export const updateVehicleValidator = [
  param('id').notEmpty().withMessage('Vehicle id is required'),
  body('registrationNumber')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Registration number must be 3–30 characters')
    .matches(/^[A-Za-z0-9\- ]+$/)
    .withMessage('Registration number contains invalid characters'),
  body('vehicleName').optional().trim().notEmpty().withMessage('Vehicle name cannot be empty'),
  body('vehicleModel').optional().trim().notEmpty().withMessage('Vehicle model cannot be empty'),
  body('vehicleType').optional().isIn(vehicleTypes).withMessage('Invalid vehicle type'),
  body('capacity').optional().isFloat({ gt: 0 }).withMessage('Capacity must be greater than 0'),
  body('odometer').optional().isFloat({ min: 0 }).withMessage('Odometer cannot be negative'),
  body('acquisitionCost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Acquisition cost cannot be negative'),
  body('status')
    .optional()
    .isIn(Object.values(VEHICLE_STATUSES))
    .withMessage('Invalid vehicle status'),
  body('region').optional().trim().notEmpty().withMessage('Region cannot be empty'),
];

export const vehicleIdValidator = [
  param('id').notEmpty().withMessage('Vehicle id is required'),
];

export const listVehiclesValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1–100'),
  query('status')
    .optional()
    .isIn(Object.values(VEHICLE_STATUSES))
    .withMessage('Invalid status filter'),
  query('vehicleType').optional().isIn(vehicleTypes).withMessage('Invalid type filter'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'registrationNumber', 'vehicleName', 'odometer', 'status', 'region'])
    .withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('sortOrder must be asc or desc'),
];

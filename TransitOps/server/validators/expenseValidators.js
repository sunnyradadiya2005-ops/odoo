import { body, param, query } from 'express-validator';
import { EXPENSE_CATEGORIES } from '../utils/constants.js';

export const createExpenseValidator = [
  body('category').isIn(Object.values(EXPENSE_CATEGORIES)).withMessage('Invalid category'),
  body('amount').notEmpty().withMessage('Amount is required').isFloat({ gt: 0 }).withMessage('Amount must be > 0'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 500 }),
  body('vehicleId').optional({ nullable: true }).isString(),
  body('date').optional().isISO8601(),
];

export const updateExpenseValidator = [
  param('id').notEmpty(),
  body('category').optional().isIn(Object.values(EXPENSE_CATEGORIES)),
  body('amount').optional().isFloat({ gt: 0 }),
  body('description').optional().trim().notEmpty(),
  body('vehicleId').optional({ nullable: true }),
  body('date').optional().isISO8601(),
];

export const expenseIdValidator = [param('id').notEmpty()];

export const listExpenseValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('category').optional().isIn(Object.values(EXPENSE_CATEGORIES)),
  query('sortBy').optional().isIn(['date', 'amount', 'createdAt', 'category']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

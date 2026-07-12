import * as expenseService from '../services/expenseService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await expenseService.listExpenses(req.query);
  return sendSuccess(res, { message: 'Expenses retrieved', data: result.items, meta: result.meta });
});

export const getById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getExpenseById(req.params.id);
  return sendSuccess(res, { message: 'Expense retrieved', data: expense });
});

export const create = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Expense created', data: expense });
});

export const update = asyncHandler(async (req, res) => {
  const expense = await expenseService.updateExpense(req.params.id, req.body);
  return sendSuccess(res, { message: 'Expense updated', data: expense });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await expenseService.deleteExpense(req.params.id);
  return sendSuccess(res, { message: 'Expense deleted', data: result });
});

import * as fuelService from '../services/fuelService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await fuelService.listFuelLogs(req.query);
  return sendSuccess(res, { message: 'Fuel logs retrieved', data: result.items, meta: result.meta });
});

export const getById = asyncHandler(async (req, res) => {
  const log = await fuelService.getFuelLogById(req.params.id);
  return sendSuccess(res, { message: 'Fuel log retrieved', data: log });
});

export const create = asyncHandler(async (req, res) => {
  const log = await fuelService.createFuelLog(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Fuel log created', data: log });
});

export const update = asyncHandler(async (req, res) => {
  const log = await fuelService.updateFuelLog(req.params.id, req.body);
  return sendSuccess(res, { message: 'Fuel log updated', data: log });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await fuelService.deleteFuelLog(req.params.id);
  return sendSuccess(res, { message: 'Fuel log deleted', data: result });
});

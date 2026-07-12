import * as driverService from '../services/driverService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await driverService.listDrivers(req.query);
  return sendSuccess(res, {
    message: 'Drivers retrieved',
    data: result.items,
    meta: result.meta,
  });
});

export const getById = asyncHandler(async (req, res) => {
  const driver = await driverService.getDriverById(req.params.id);
  return sendSuccess(res, {
    message: 'Driver retrieved',
    data: driver,
  });
});

export const create = asyncHandler(async (req, res) => {
  const driver = await driverService.createDriver(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Driver created successfully',
    data: driver,
  });
});

export const update = asyncHandler(async (req, res) => {
  const driver = await driverService.updateDriver(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Driver updated successfully',
    data: driver,
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await driverService.deleteDriver(req.params.id);
  return sendSuccess(res, {
    message: result.deleted
      ? 'Driver deleted successfully'
      : 'Driver suspended due to trip history',
    data: result,
  });
});

export const options = asyncHandler(async (req, res) => {
  const dispatchableOnly = req.query.dispatchableOnly === 'true';
  const items = await driverService.getDriverOptions({ dispatchableOnly });
  return sendSuccess(res, {
    message: 'Driver options',
    data: items,
  });
});

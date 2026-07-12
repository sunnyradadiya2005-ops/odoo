import * as vehicleService from '../services/vehicleService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await vehicleService.listVehicles(req.query);
  return sendSuccess(res, {
    message: 'Vehicles retrieved',
    data: result.items,
    meta: result.meta,
  });
});

export const getById = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.getVehicleById(req.params.id);
  return sendSuccess(res, {
    message: 'Vehicle retrieved',
    data: vehicle,
  });
});

export const create = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.createVehicle(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Vehicle created successfully',
    data: vehicle,
  });
});

export const update = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Vehicle updated successfully',
    data: vehicle,
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await vehicleService.deleteVehicle(req.params.id);
  return sendSuccess(res, {
    message: result.deleted ? 'Vehicle deleted successfully' : 'Vehicle retired due to trip history',
    data: result,
  });
});

export const options = asyncHandler(async (req, res) => {
  const items = await vehicleService.getVehicleOptions();
  return sendSuccess(res, {
    message: 'Vehicle options',
    data: items,
  });
});

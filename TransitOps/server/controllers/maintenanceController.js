import * as maintenanceService from '../services/maintenanceService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await maintenanceService.listMaintenance(req.query);
  return sendSuccess(res, {
    message: 'Maintenance records retrieved',
    data: result.items,
    meta: result.meta,
  });
});

export const getById = asyncHandler(async (req, res) => {
  const record = await maintenanceService.getMaintenanceById(req.params.id);
  return sendSuccess(res, {
    message: 'Maintenance record retrieved',
    data: record,
  });
});

export const create = asyncHandler(async (req, res) => {
  const record = await maintenanceService.createMaintenance(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Maintenance opened. Vehicle moved to In Shop.',
    data: record,
  });
});

export const update = asyncHandler(async (req, res) => {
  const record = await maintenanceService.updateMaintenance(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Maintenance updated',
    data: record,
  });
});

export const close = asyncHandler(async (req, res) => {
  const record = await maintenanceService.closeMaintenance(req.params.id);
  return sendSuccess(res, {
    message: 'Maintenance closed. Vehicle availability updated.',
    data: record,
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await maintenanceService.deleteMaintenance(req.params.id);
  return sendSuccess(res, {
    message: 'Maintenance record deleted',
    data: result,
  });
});

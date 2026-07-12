import * as tripService from '../services/tripService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await tripService.listTrips(req.query, req.user);
  return sendSuccess(res, {
    message: 'Trips retrieved',
    data: result.items,
    meta: result.meta,
  });
});

export const getById = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripById(req.params.id, req.user);
  return sendSuccess(res, {
    message: 'Trip retrieved',
    data: trip,
  });
});

export const create = asyncHandler(async (req, res) => {
  const trip = await tripService.createTrip(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Trip created as draft',
    data: trip,
  });
});

export const update = asyncHandler(async (req, res) => {
  const trip = await tripService.updateTrip(req.params.id, req.body, req.user);
  return sendSuccess(res, {
    message: 'Trip updated',
    data: trip,
  });
});

export const dispatch = asyncHandler(async (req, res) => {
  const trip = await tripService.dispatchTrip(req.params.id, req.user);
  return sendSuccess(res, {
    message: 'Trip dispatched successfully',
    data: trip,
  });
});

export const complete = asyncHandler(async (req, res) => {
  const trip = await tripService.completeTrip(req.params.id, req.body, req.user);
  return sendSuccess(res, {
    message: 'Trip completed successfully',
    data: trip,
  });
});

export const cancel = asyncHandler(async (req, res) => {
  const trip = await tripService.cancelTrip(req.params.id, req.user);
  return sendSuccess(res, {
    message: 'Trip cancelled',
    data: trip,
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await tripService.deleteTrip(req.params.id, req.user);
  return sendSuccess(res, {
    message: 'Draft trip deleted',
    data: result,
  });
});

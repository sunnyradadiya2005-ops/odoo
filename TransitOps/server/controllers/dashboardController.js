import * as dashboardService from '../services/dashboardService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardStats();
  return sendSuccess(res, {
    message: 'Dashboard data',
    data,
  });
});

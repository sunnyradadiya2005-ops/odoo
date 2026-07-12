import * as userService from '../services/userService.js';
import * as systemConfigService from '../services/systemConfigService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.query);
  return sendSuccess(res, { message: 'Users retrieved', data: result.items, meta: result.meta });
});

export const create = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'User created', data: user });
});

export const update = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req.user.id);
  return sendSuccess(res, { message: 'User updated', data: user });
});

export const unlock = asyncHandler(async (req, res) => {
  const user = await userService.unlockUser(req.params.id);
  return sendSuccess(res, { message: 'Account unlocked', data: user });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const user = await userService.resetUserPassword(req.params.id, req.body.password);
  return sendSuccess(res, { message: 'Password reset successfully', data: user });
});

export const getSecurityConfig = asyncHandler(async (req, res) => {
  const config = await systemConfigService.getSystemConfig();
  return sendSuccess(res, { message: 'Security config', data: config });
});

export const updateSecurityConfig = asyncHandler(async (req, res) => {
  const config = await systemConfigService.updateSystemConfig(req.body);
  return sendSuccess(res, { message: 'Security config updated', data: config });
});

export const search = asyncHandler(async (req, res) => {
  const data = await userService.globalSearch(req.query.q);
  return sendSuccess(res, { message: 'Search results', data });
});

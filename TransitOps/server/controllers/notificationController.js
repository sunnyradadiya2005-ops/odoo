import * as notificationService from '../services/notificationService.js';
import * as reminderService from '../services/reminderService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const items = await notificationService.listNotifications(req.user, req.query);
  return sendSuccess(res, { message: 'Notifications retrieved', data: items });
});

export const markRead = asyncHandler(async (req, res) => {
  const item = await notificationService.markRead(req.params.id, req.user);
  return sendSuccess(res, { message: 'Notification marked as read', data: item });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user);
  return sendSuccess(res, { message: 'All notifications marked as read' });
});

export const runReminders = asyncHandler(async (req, res) => {
  const result = await reminderService.runLicenseExpiryReminders();
  return sendSuccess(res, { message: 'License reminders processed', data: result });
});

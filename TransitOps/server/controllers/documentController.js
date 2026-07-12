import * as documentService from '../services/documentService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const items = await documentService.listDocuments(req.query);
  return sendSuccess(res, { message: 'Documents retrieved', data: items });
});

export const create = asyncHandler(async (req, res) => {
  const doc = await documentService.createDocument({
    file: req.file,
    body: req.body,
    userId: req.user.id,
  });
  return sendSuccess(res, { statusCode: 201, message: 'Document uploaded', data: doc });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await documentService.deleteDocument(req.params.id);
  return sendSuccess(res, { message: 'Document deleted', data: result });
});

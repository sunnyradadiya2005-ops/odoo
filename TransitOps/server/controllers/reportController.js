import * as reportService from '../services/reportService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getReports = asyncHandler(async (req, res) => {
  const data = await reportService.getOperationalReports();
  return sendSuccess(res, { message: 'Reports generated', data });
});

export const exportCsv = asyncHandler(async (req, res) => {
  const type = req.query.type || 'summary';
  const csv = await reportService.exportReportsCsv(type);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="transitops-${type}.csv"`);
  return res.status(200).send(csv);
});

export const exportPdf = asyncHandler(async (req, res) => {
  const buffer = await reportService.exportReportsPdf();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="transitops-report.pdf"');
  return res.status(200).send(buffer);
});

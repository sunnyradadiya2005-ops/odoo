import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const listDocuments = async (query) => {
  const where = {};
  if (query.vehicleId) where.vehicleId = query.vehicleId;
  if (query.driverId) where.driverId = query.driverId;
  if (query.documentType) where.documentType = query.documentType;

  return prisma.document.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
};

export const createDocument = async ({ file, body, userId }) => {
  if (!file) throw new AppError('File is required', 400);

  const ownerType = body.ownerType;
  if (!['VEHICLE', 'DRIVER'].includes(ownerType)) {
    throw new AppError('ownerType must be VEHICLE or DRIVER', 400);
  }

  const documentType = body.documentType;
  const allowed = ['RC', 'INSURANCE', 'PUC', 'DRIVING_LICENSE', 'OTHER'];
  if (!allowed.includes(documentType)) {
    throw new AppError('Invalid document type', 400);
  }

  if (ownerType === 'VEHICLE' && !body.vehicleId) {
    throw new AppError('vehicleId is required for vehicle documents', 400);
  }
  if (ownerType === 'DRIVER' && !body.driverId) {
    throw new AppError('driverId is required for driver documents', 400);
  }

  return prisma.document.create({
    data: {
      ownerType,
      documentType,
      fileName: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      filePath: path.join('uploads', 'documents', file.filename).replace(/\\/g, '/'),
      expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      vehicleId: body.vehicleId || null,
      driverId: body.driverId || null,
      uploadedById: userId || null,
    },
  });
};

export const deleteDocument = async (id) => {
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc) throw new AppError('Document not found', 404);

  const absolute = path.join(__dirname, '..', doc.filePath);
  if (fs.existsSync(absolute)) {
    fs.unlinkSync(absolute);
  }

  await prisma.document.delete({ where: { id } });
  return { id, deleted: true };
};

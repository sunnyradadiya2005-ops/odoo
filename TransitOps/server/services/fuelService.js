import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

const include = {
  vehicle: { select: { id: true, registrationNumber: true, vehicleName: true } },
  trip: { select: { id: true, source: true, destination: true, status: true } },
};

export const listFuelLogs = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'date';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  const where = {};

  if (query.vehicleId) where.vehicleId = query.vehicleId;
  if (query.tripId) where.tripId = query.tripId;
  if (query.search) {
    where.OR = [
      { vehicle: { registrationNumber: { contains: query.search, mode: 'insensitive' } } },
      { vehicle: { vehicleName: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.fuelLog.count({ where }),
    prisma.fuelLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include,
    }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const getFuelLogById = async (id) => {
  const log = await prisma.fuelLog.findUnique({ where: { id }, include });
  if (!log) throw new AppError('Fuel log not found', 404);
  return log;
};

export const createFuelLog = async (payload) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  if (payload.tripId) {
    const trip = await prisma.trip.findUnique({ where: { id: payload.tripId } });
    if (!trip) throw new AppError('Trip not found', 404);
    if (trip.vehicleId !== payload.vehicleId) {
      throw new AppError('Trip does not belong to the selected vehicle', 400);
    }
  }

  const log = await prisma.fuelLog.create({
    data: {
      vehicleId: payload.vehicleId,
      tripId: payload.tripId || null,
      liters: Number(payload.liters),
      cost: Number(payload.cost),
      date: payload.date ? new Date(payload.date) : new Date(),
      odometer: payload.odometer != null ? Number(payload.odometer) : null,
    },
    include,
  });

  // Optionally create matching expense entry for analytics consistency
  await prisma.expense.create({
    data: {
      vehicleId: payload.vehicleId,
      category: 'FUEL',
      amount: Number(payload.cost),
      description: `Fuel fill-up ${Number(payload.liters)} L` +
        (log.vehicle?.registrationNumber ? ` · ${log.vehicle.registrationNumber}` : ''),
      date: log.date,
    },
  });

  return log;
};

export const updateFuelLog = async (id, payload) => {
  const existing = await prisma.fuelLog.findUnique({ where: { id } });
  if (!existing) throw new AppError('Fuel log not found', 404);

  if (payload.vehicleId) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
    if (!vehicle) throw new AppError('Vehicle not found', 404);
  }

  if (payload.tripId) {
    const trip = await prisma.trip.findUnique({ where: { id: payload.tripId } });
    if (!trip) throw new AppError('Trip not found', 404);
    const vehicleId = payload.vehicleId || existing.vehicleId;
    if (trip.vehicleId !== vehicleId) {
      throw new AppError('Trip does not belong to the selected vehicle', 400);
    }
  }

  return prisma.fuelLog.update({
    where: { id },
    data: {
      vehicleId: payload.vehicleId,
      tripId: payload.tripId === null ? null : payload.tripId,
      liters: payload.liters !== undefined ? Number(payload.liters) : undefined,
      cost: payload.cost !== undefined ? Number(payload.cost) : undefined,
      date: payload.date ? new Date(payload.date) : undefined,
      odometer: payload.odometer !== undefined ? (payload.odometer == null ? null : Number(payload.odometer)) : undefined,
    },
    include,
  });
};

export const deleteFuelLog = async (id) => {
  const existing = await prisma.fuelLog.findUnique({ where: { id } });
  if (!existing) throw new AppError('Fuel log not found', 404);
  await prisma.fuelLog.delete({ where: { id } });
  return { id, deleted: true };
};

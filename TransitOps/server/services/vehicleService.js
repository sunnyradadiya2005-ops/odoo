import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import { VEHICLE_STATUSES } from '../utils/constants.js';

const normalizeRegistration = (value) =>
  String(value || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');

const buildListQuery = ({ search, status, vehicleType, region }) => {
  const where = {};

  if (status) where.status = status;
  if (vehicleType) where.vehicleType = vehicleType;
  if (region) where.region = { contains: region, mode: 'insensitive' };

  if (search) {
    where.OR = [
      { registrationNumber: { contains: search, mode: 'insensitive' } },
      { vehicleName: { contains: search, mode: 'insensitive' } },
      { vehicleModel: { contains: search, mode: 'insensitive' } },
      { region: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
};

export const listVehicles = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where = buildListQuery(query);

  const [total, items] = await Promise.all([
    prisma.vehicle.count({ where }),
    prisma.vehicle.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        _count: {
          select: {
            trips: true,
            maintenance: true,
            fuelLogs: true,
            documents: true,
          },
        },
      },
    }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getVehicleById = async (id) => {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      documents: {
        orderBy: { createdAt: 'desc' },
      },
      maintenance: {
        orderBy: { startDate: 'desc' },
        take: 5,
      },
      trips: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          driver: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  return vehicle;
};

export const createVehicle = async (payload) => {
  const registrationNumber = normalizeRegistration(payload.registrationNumber);

  const existing = await prisma.vehicle.findUnique({
    where: { registrationNumber },
  });

  if (existing) {
    throw new AppError('Registration number must be unique', 409);
  }

  const status = payload.status || VEHICLE_STATUSES.AVAILABLE;

  if (status === VEHICLE_STATUSES.RETIRED) {
    // Allowed at create, but retired vehicles stay retired / never "available" via updates
  }

  return prisma.vehicle.create({
    data: {
      registrationNumber,
      vehicleName: payload.vehicleName.trim(),
      vehicleModel: payload.vehicleModel.trim(),
      vehicleType: payload.vehicleType || 'TRUCK',
      capacity: Number(payload.capacity),
      odometer: Number(payload.odometer || 0),
      acquisitionCost: Number(payload.acquisitionCost || 0),
      status,
      region: payload.region.trim(),
    },
  });
};

export const updateVehicle = async (id, payload) => {
  const existing = await prisma.vehicle.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Vehicle not found', 404);
  }

  const data = {};

  if (payload.registrationNumber !== undefined) {
    const registrationNumber = normalizeRegistration(payload.registrationNumber);
    if (registrationNumber !== existing.registrationNumber) {
      const clash = await prisma.vehicle.findUnique({ where: { registrationNumber } });
      if (clash) {
        throw new AppError('Registration number must be unique', 409);
      }
    }
    data.registrationNumber = registrationNumber;
  }

  if (payload.vehicleName !== undefined) data.vehicleName = payload.vehicleName.trim();
  if (payload.vehicleModel !== undefined) data.vehicleModel = payload.vehicleModel.trim();
  if (payload.vehicleType !== undefined) data.vehicleType = payload.vehicleType;
  if (payload.capacity !== undefined) data.capacity = Number(payload.capacity);
  if (payload.odometer !== undefined) data.odometer = Number(payload.odometer);
  if (payload.acquisitionCost !== undefined) {
    data.acquisitionCost = Number(payload.acquisitionCost);
  }
  if (payload.region !== undefined) data.region = payload.region.trim();

  if (payload.status !== undefined) {
    // Business rule: retired vehicles never become available again
    if (
      existing.status === VEHICLE_STATUSES.RETIRED &&
      payload.status === VEHICLE_STATUSES.AVAILABLE
    ) {
      throw new AppError('Retired vehicles can never be set to Available', 400);
    }

    // Prevent manual flip to On Trip / In Shop outside workflow modules
    // (still allow Admin/Fleet Manager corrections except retired → available)
    if (
      existing.status === VEHICLE_STATUSES.ON_TRIP &&
      payload.status === VEHICLE_STATUSES.AVAILABLE
    ) {
      const activeTrip = await prisma.trip.findFirst({
        where: { vehicleId: id, status: 'DISPATCHED' },
      });
      if (activeTrip) {
        throw new AppError(
          'Vehicle is on an active trip. Complete or cancel the trip first.',
          400
        );
      }
    }

    if (
      existing.status === VEHICLE_STATUSES.IN_SHOP &&
      payload.status === VEHICLE_STATUSES.AVAILABLE
    ) {
      const openMaintenance = await prisma.maintenance.findFirst({
        where: { vehicleId: id, status: 'OPEN' },
      });
      if (openMaintenance) {
        throw new AppError(
          'Vehicle has open maintenance. Close maintenance before setting Available.',
          400
        );
      }
    }

    data.status = payload.status;
  }

  return prisma.vehicle.update({
    where: { id },
    data,
  });
};

export const deleteVehicle = async (id) => {
  const existing = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      trips: { where: { status: { in: ['DRAFT', 'DISPATCHED'] } }, take: 1 },
      maintenance: { where: { status: 'OPEN' }, take: 1 },
    },
  });

  if (!existing) {
    throw new AppError('Vehicle not found', 404);
  }

  if (existing.status === VEHICLE_STATUSES.ON_TRIP) {
    throw new AppError('Cannot delete a vehicle that is currently on trip', 400);
  }

  if (existing.trips.length > 0) {
    throw new AppError('Cannot delete a vehicle with active or draft trips', 400);
  }

  if (existing.maintenance.length > 0) {
    throw new AppError('Cannot delete a vehicle with open maintenance', 400);
  }

  // Soft-retire preferred over hard delete when history exists
  const historyCount = await prisma.trip.count({ where: { vehicleId: id } });
  if (historyCount > 0) {
    return prisma.vehicle.update({
      where: { id },
      data: { status: VEHICLE_STATUSES.RETIRED },
    });
  }

  await prisma.vehicle.delete({ where: { id } });
  return { id, deleted: true };
};

export const getVehicleOptions = async () => {
  return prisma.vehicle.findMany({
    where: { status: { not: VEHICLE_STATUSES.RETIRED } },
    select: {
      id: true,
      registrationNumber: true,
      vehicleName: true,
      status: true,
      capacity: true,
    },
    orderBy: { registrationNumber: 'asc' },
  });
};

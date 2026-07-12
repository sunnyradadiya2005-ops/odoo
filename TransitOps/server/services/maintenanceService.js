import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import {
  MAINTENANCE_STATUSES,
  TRIP_STATUSES,
  VEHICLE_STATUSES,
} from '../utils/constants.js';

const includeVehicle = {
  vehicle: {
    select: {
      id: true,
      registrationNumber: true,
      vehicleName: true,
      status: true,
      region: true,
    },
  },
};

const createMaintenanceNotification = async ({ title, message, meta }) => {
  await prisma.notification.create({
    data: {
      title,
      message,
      type: 'MAINTENANCE_DUE',
      meta,
    },
  });
};

export const listMaintenance = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where = {};
  if (query.status) where.status = query.status;
  if (query.maintenanceType) where.maintenanceType = query.maintenanceType;
  if (query.vehicleId) where.vehicleId = query.vehicleId;

  if (query.search) {
    where.OR = [
      { description: { contains: query.search, mode: 'insensitive' } },
      { vehicle: { registrationNumber: { contains: query.search, mode: 'insensitive' } } },
      { vehicle: { vehicleName: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.maintenance.count({ where }),
    prisma.maintenance.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: includeVehicle,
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

export const getMaintenanceById = async (id) => {
  const record = await prisma.maintenance.findUnique({
    where: { id },
    include: includeVehicle,
  });

  if (!record) {
    throw new AppError('Maintenance record not found', 404);
  }

  return record;
};

export const createMaintenance = async (payload) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  if (vehicle.status === VEHICLE_STATUSES.RETIRED) {
    throw new AppError('Cannot open maintenance for a retired vehicle', 400);
  }

  if (vehicle.status === VEHICLE_STATUSES.ON_TRIP) {
    throw new AppError('Cannot open maintenance while vehicle is on a trip', 400);
  }

  const activeTrip = await prisma.trip.findFirst({
    where: {
      vehicleId: vehicle.id,
      status: { in: [TRIP_STATUSES.DRAFT, TRIP_STATUSES.DISPATCHED] },
    },
  });

  if (activeTrip) {
    throw new AppError('Vehicle has an active or draft trip. Resolve it before maintenance.', 400);
  }

  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.maintenance.create({
      data: {
        vehicleId: payload.vehicleId,
        maintenanceType: payload.maintenanceType || 'ROUTINE',
        description: payload.description.trim(),
        cost: Number(payload.cost || 0),
        status: MAINTENANCE_STATUSES.OPEN,
        startDate: payload.startDate ? new Date(payload.startDate) : new Date(),
      },
      include: includeVehicle,
    });

    await tx.vehicle.update({
      where: { id: vehicle.id },
      data: { status: VEHICLE_STATUSES.IN_SHOP },
    });

    return created;
  });

  await createMaintenanceNotification({
    title: 'Maintenance Opened',
    message: `${vehicle.registrationNumber} moved to In Shop for ${record.maintenanceType}.`,
    meta: { maintenanceId: record.id, vehicleId: vehicle.id },
  });

  return record;
};

export const updateMaintenance = async (id, payload) => {
  const existing = await prisma.maintenance.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Maintenance record not found', 404);
  }

  if (existing.status === MAINTENANCE_STATUSES.CLOSED) {
    throw new AppError('Closed maintenance records cannot be edited', 400);
  }

  return prisma.maintenance.update({
    where: { id },
    data: {
      maintenanceType: payload.maintenanceType,
      description:
        payload.description !== undefined ? payload.description.trim() : undefined,
      cost: payload.cost !== undefined ? Number(payload.cost) : undefined,
      startDate: payload.startDate ? new Date(payload.startDate) : undefined,
    },
    include: includeVehicle,
  });
};

export const closeMaintenance = async (id) => {
  const existing = await prisma.maintenance.findUnique({
    where: { id },
    include: { vehicle: true },
  });

  if (!existing) {
    throw new AppError('Maintenance record not found', 404);
  }

  if (existing.status === MAINTENANCE_STATUSES.CLOSED) {
    throw new AppError('Maintenance is already closed', 400);
  }

  const closed = await prisma.$transaction(async (tx) => {
    const updated = await tx.maintenance.update({
      where: { id },
      data: {
        status: MAINTENANCE_STATUSES.CLOSED,
        endDate: new Date(),
      },
      include: includeVehicle,
    });

    const otherOpen = await tx.maintenance.count({
      where: {
        vehicleId: existing.vehicleId,
        status: MAINTENANCE_STATUSES.OPEN,
        id: { not: id },
      },
    });

    // Business rule: Maintenance Close → Vehicle Available
    // Never force Available if retired or still has other open jobs
    if (
      otherOpen === 0 &&
      existing.vehicle.status !== VEHICLE_STATUSES.RETIRED &&
      existing.vehicle.status !== VEHICLE_STATUSES.ON_TRIP
    ) {
      await tx.vehicle.update({
        where: { id: existing.vehicleId },
        data: { status: VEHICLE_STATUSES.AVAILABLE },
      });
    }

    return updated;
  });

  await createMaintenanceNotification({
    title: 'Maintenance Closed',
    message: `Maintenance for ${existing.vehicle.registrationNumber} has been closed.`,
    meta: { maintenanceId: closed.id, vehicleId: existing.vehicleId },
  });

  return closed;
};

export const deleteMaintenance = async (id) => {
  const existing = await prisma.maintenance.findUnique({
    where: { id },
    include: { vehicle: true },
  });

  if (!existing) {
    throw new AppError('Maintenance record not found', 404);
  }

  if (existing.status === MAINTENANCE_STATUSES.OPEN) {
    // Closing side-effects: restore vehicle if this was the only open job
    await prisma.$transaction(async (tx) => {
      await tx.maintenance.delete({ where: { id } });

      const otherOpen = await tx.maintenance.count({
        where: {
          vehicleId: existing.vehicleId,
          status: MAINTENANCE_STATUSES.OPEN,
        },
      });

      if (
        otherOpen === 0 &&
        existing.vehicle.status === VEHICLE_STATUSES.IN_SHOP
      ) {
        await tx.vehicle.update({
          where: { id: existing.vehicleId },
          data: { status: VEHICLE_STATUSES.AVAILABLE },
        });
      }
    });

    return { id, deleted: true };
  }

  await prisma.maintenance.delete({ where: { id } });
  return { id, deleted: true };
};

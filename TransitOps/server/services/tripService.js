import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import {
  DRIVER_STATUSES,
  ROLES,
  TRIP_STATUSES,
  VEHICLE_STATUSES,
} from '../utils/constants.js';
import { assertLicenseValidForDispatch } from './driverService.js';

const tripInclude = {
  vehicle: {
    select: {
      id: true,
      registrationNumber: true,
      vehicleName: true,
      status: true,
      capacity: true,
      region: true,
    },
  },
  driver: {
    select: {
      id: true,
      name: true,
      licenseNumber: true,
      licenseExpiry: true,
      status: true,
      safetyScore: true,
      phone: true,
    },
  },
};

const assertFleetManagerAccess = (user) => {
  if (![ROLES.ADMIN, ROLES.FLEET_MANAGER].includes(user.role)) {
    throw new AppError('Only Fleet Managers can perform this action', 403);
  }
};

const assertCanViewTrip = (user, trip) => {
  if (user.role === ROLES.ADMIN || user.role === ROLES.FLEET_MANAGER) return;
  if (user.role === ROLES.DRIVER && user.driverId && trip.driverId === user.driverId) return;
  throw new AppError('You do not have access to this trip', 403);
};

const validateAssignmentRules = async ({
  vehicleId,
  driverId,
  cargoWeight,
  excludeTripId = null,
}) => {
  const [vehicle, driver] = await Promise.all([
    prisma.vehicle.findUnique({ where: { id: vehicleId } }),
    prisma.driver.findUnique({ where: { id: driverId } }),
  ]);

  if (!vehicle) throw new AppError('Vehicle not found', 404);
  if (!driver) throw new AppError('Driver not found', 404);

  if (vehicle.status === VEHICLE_STATUSES.RETIRED) {
    throw new AppError('Retired vehicles cannot be assigned to trips', 400);
  }

  if (vehicle.status === VEHICLE_STATUSES.IN_SHOP) {
    throw new AppError('Vehicle is in shop and cannot be dispatched', 400);
  }

  if (Number(cargoWeight) > Number(vehicle.capacity)) {
    throw new AppError('Cargo weight exceeds vehicle capacity', 400);
  }

  assertLicenseValidForDispatch(driver);

  const activeVehicleTrip = await prisma.trip.findFirst({
    where: {
      vehicleId,
      status: { in: [TRIP_STATUSES.DRAFT, TRIP_STATUSES.DISPATCHED] },
      ...(excludeTripId ? { id: { not: excludeTripId } } : {}),
    },
  });

  if (activeVehicleTrip) {
    throw new AppError('Vehicle already has an active or draft trip', 400);
  }

  const activeDriverTrip = await prisma.trip.findFirst({
    where: {
      driverId,
      status: { in: [TRIP_STATUSES.DRAFT, TRIP_STATUSES.DISPATCHED] },
      ...(excludeTripId ? { id: { not: excludeTripId } } : {}),
    },
  });

  if (activeDriverTrip) {
    throw new AppError('Driver already has an active or draft trip', 400);
  }

  return { vehicle, driver };
};

const validateDispatchReadiness = async (trip) => {
  const { vehicle, driver } = await validateAssignmentRules({
    vehicleId: trip.vehicleId,
    driverId: trip.driverId,
    cargoWeight: trip.cargoWeight,
    excludeTripId: trip.id,
  });

  if (vehicle.status !== VEHICLE_STATUSES.AVAILABLE) {
    throw new AppError(
      `Vehicle must be Available to dispatch (current: ${vehicle.status})`,
      400
    );
  }

  if (driver.status !== DRIVER_STATUSES.AVAILABLE) {
    throw new AppError(
      `Driver must be Available to dispatch (current: ${driver.status})`,
      400
    );
  }

  return { vehicle, driver };
};

const createTripNotification = async ({ title, message, type, meta }) => {
  await prisma.notification.create({
    data: {
      title,
      message,
      type,
      meta,
    },
  });
};

export const listTrips = async (query, user) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where = {};

  if (user.role === ROLES.DRIVER) {
    if (!user.driverId) {
      return {
        items: [],
        meta: { page: 1, limit, total: 0, totalPages: 1 },
      };
    }
    where.driverId = user.driverId;
  }

  if (query.status) where.status = query.status;
  if (query.vehicleId) where.vehicleId = query.vehicleId;
  if (query.driverId && user.role !== ROLES.DRIVER) where.driverId = query.driverId;

  if (query.search) {
    where.OR = [
      { source: { contains: query.search, mode: 'insensitive' } },
      { destination: { contains: query.search, mode: 'insensitive' } },
      { notes: { contains: query.search, mode: 'insensitive' } },
      { vehicle: { registrationNumber: { contains: query.search, mode: 'insensitive' } } },
      { driver: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.trip.count({ where }),
    prisma.trip.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: tripInclude,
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

export const getTripById = async (id, user) => {
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      ...tripInclude,
      fuelLogs: { orderBy: { date: 'desc' }, take: 10 },
    },
  });

  if (!trip) throw new AppError('Trip not found', 404);
  assertCanViewTrip(user, trip);
  return trip;
};

export const createTrip = async (payload, user) => {
  assertFleetManagerAccess(user);

  await validateAssignmentRules({
    vehicleId: payload.vehicleId,
    driverId: payload.driverId,
    cargoWeight: payload.cargoWeight,
  });

  return prisma.trip.create({
    data: {
      vehicleId: payload.vehicleId,
      driverId: payload.driverId,
      source: payload.source.trim(),
      destination: payload.destination.trim(),
      cargoWeight: Number(payload.cargoWeight),
      plannedDistance: Number(payload.plannedDistance),
      notes: payload.notes?.trim() || null,
      status: TRIP_STATUSES.DRAFT,
    },
    include: tripInclude,
  });
};

export const updateTrip = async (id, payload, user) => {
  assertFleetManagerAccess(user);

  const existing = await prisma.trip.findUnique({ where: { id } });
  if (!existing) throw new AppError('Trip not found', 404);

  if (existing.status !== TRIP_STATUSES.DRAFT) {
    throw new AppError('Only draft trips can be edited', 400);
  }

  const vehicleId = payload.vehicleId || existing.vehicleId;
  const driverId = payload.driverId || existing.driverId;
  const cargoWeight =
    payload.cargoWeight !== undefined ? payload.cargoWeight : existing.cargoWeight;

  await validateAssignmentRules({
    vehicleId,
    driverId,
    cargoWeight,
    excludeTripId: id,
  });

  return prisma.trip.update({
    where: { id },
    data: {
      vehicleId,
      driverId,
      source: payload.source !== undefined ? payload.source.trim() : undefined,
      destination: payload.destination !== undefined ? payload.destination.trim() : undefined,
      cargoWeight: payload.cargoWeight !== undefined ? Number(payload.cargoWeight) : undefined,
      plannedDistance:
        payload.plannedDistance !== undefined ? Number(payload.plannedDistance) : undefined,
      notes: payload.notes !== undefined ? payload.notes?.trim() || null : undefined,
    },
    include: tripInclude,
  });
};

export const dispatchTrip = async (id, user) => {
  assertFleetManagerAccess(user);

  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) throw new AppError('Trip not found', 404);

  if (trip.status !== TRIP_STATUSES.DRAFT) {
    throw new AppError('Only draft trips can be dispatched', 400);
  }

  await validateDispatchReadiness(trip);

  const updated = await prisma.$transaction(async (tx) => {
    const dispatched = await tx.trip.update({
      where: { id },
      data: {
        status: TRIP_STATUSES.DISPATCHED,
        dispatchDate: new Date(),
      },
      include: tripInclude,
    });

    await tx.vehicle.update({
      where: { id: trip.vehicleId },
      data: { status: VEHICLE_STATUSES.ON_TRIP },
    });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: DRIVER_STATUSES.ON_TRIP },
    });

    return dispatched;
  });

  await createTripNotification({
    title: 'Trip Dispatched',
    message: `Trip ${updated.source} → ${updated.destination} has been dispatched.`,
    type: 'TRIP_DISPATCHED',
    meta: { tripId: updated.id },
  });

  return updated;
};

export const completeTrip = async (id, payload, user) => {
  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) throw new AppError('Trip not found', 404);

  if (trip.status !== TRIP_STATUSES.DISPATCHED) {
    throw new AppError('Only dispatched trips can be completed', 400);
  }

  const isOwnerDriver =
    user.role === ROLES.DRIVER && user.driverId && user.driverId === trip.driverId;
  const isManager = [ROLES.ADMIN, ROLES.FLEET_MANAGER].includes(user.role);

  if (!isOwnerDriver && !isManager) {
    throw new AppError('You do not have permission to complete this trip', 403);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const completed = await tx.trip.update({
      where: { id },
      data: {
        status: TRIP_STATUSES.COMPLETED,
        completionDate: new Date(),
        actualDistance: Number(payload.actualDistance),
        fuelConsumed:
          payload.fuelConsumed !== undefined && payload.fuelConsumed !== null
            ? Number(payload.fuelConsumed)
            : trip.fuelConsumed,
        notes: payload.notes !== undefined ? payload.notes?.trim() || null : trip.notes,
      },
      include: tripInclude,
    });

    await tx.vehicle.update({
      where: { id: trip.vehicleId },
      data: {
        status: VEHICLE_STATUSES.AVAILABLE,
        ...(payload.actualDistance
          ? {
              odometer: {
                increment: Number(payload.actualDistance),
              },
            }
          : {}),
      },
    });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: DRIVER_STATUSES.AVAILABLE },
    });

    return completed;
  });

  await createTripNotification({
    title: 'Trip Completed',
    message: `Trip ${updated.source} → ${updated.destination} was completed.`,
    type: 'TRIP_COMPLETED',
    meta: { tripId: updated.id },
  });

  return updated;
};

export const cancelTrip = async (id, user) => {
  assertFleetManagerAccess(user);

  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) throw new AppError('Trip not found', 404);

  if (![TRIP_STATUSES.DRAFT, TRIP_STATUSES.DISPATCHED].includes(trip.status)) {
    throw new AppError('Only draft or dispatched trips can be cancelled', 400);
  }

  const wasDispatched = trip.status === TRIP_STATUSES.DISPATCHED;

  const updated = await prisma.$transaction(async (tx) => {
    const cancelled = await tx.trip.update({
      where: { id },
      data: {
        status: TRIP_STATUSES.CANCELLED,
      },
      include: tripInclude,
    });

    if (wasDispatched) {
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: VEHICLE_STATUSES.AVAILABLE },
      });

      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: DRIVER_STATUSES.AVAILABLE },
      });
    }

    return cancelled;
  });

  return updated;
};

export const deleteTrip = async (id, user) => {
  assertFleetManagerAccess(user);

  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) throw new AppError('Trip not found', 404);

  if (trip.status !== TRIP_STATUSES.DRAFT) {
    throw new AppError('Only draft trips can be deleted. Cancel dispatched trips instead.', 400);
  }

  await prisma.trip.delete({ where: { id } });
  return { id, deleted: true };
};

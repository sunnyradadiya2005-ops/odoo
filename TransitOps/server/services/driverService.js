import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import { DRIVER_STATUSES, TRIP_STATUSES } from '../utils/constants.js';

const normalizeLicense = (value) =>
  String(value || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');

export const isLicenseExpired = (expiryDate, referenceDate = new Date()) => {
  const expiry = new Date(expiryDate);
  const ref = new Date(referenceDate);
  expiry.setHours(23, 59, 59, 999);
  return expiry < ref;
};

export const assertLicenseValidForDispatch = (driver) => {
  if (!driver) {
    throw new AppError('Driver not found', 404);
  }

  if (isLicenseExpired(driver.licenseExpiry)) {
    throw new AppError('Expired license cannot be used for dispatch', 400);
  }

  if (driver.status === DRIVER_STATUSES.SUSPENDED) {
    throw new AppError('Suspended drivers cannot be dispatched', 400);
  }

  if (driver.status === DRIVER_STATUSES.OFF_DUTY) {
    throw new AppError('Off-duty drivers cannot be dispatched', 400);
  }

  if (driver.status === DRIVER_STATUSES.ON_TRIP) {
    throw new AppError('Driver is already on a trip', 400);
  }
};

const buildListQuery = ({ search, status, licenseExpired }) => {
  const where = {};

  if (status) where.status = status;

  if (licenseExpired === 'true') {
    where.licenseExpiry = { lt: new Date() };
  } else if (licenseExpired === 'false') {
    where.licenseExpiry = { gte: new Date() };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { licenseNumber: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { licenseCategory: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
};

export const listDrivers = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  const where = buildListQuery(query);

  const [total, items] = await Promise.all([
    prisma.driver.count({ where }),
    prisma.driver.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        user: { select: { id: true, email: true, role: true } },
        _count: { select: { trips: true, documents: true } },
      },
    }),
  ]);

  const enriched = items.map((driver) => ({
    ...driver,
    licenseExpired: isLicenseExpired(driver.licenseExpiry),
  }));

  return {
    items: enriched,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getDriverById = async (id) => {
  const driver = await prisma.driver.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      documents: { orderBy: { createdAt: 'desc' } },
      trips: {
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          vehicle: {
            select: { id: true, registrationNumber: true, vehicleName: true },
          },
        },
      },
    },
  });

  if (!driver) {
    throw new AppError('Driver not found', 404);
  }

  return {
    ...driver,
    licenseExpired: isLicenseExpired(driver.licenseExpiry),
  };
};

export const createDriver = async (payload) => {
  const licenseNumber = normalizeLicense(payload.licenseNumber);

  const existing = await prisma.driver.findUnique({ where: { licenseNumber } });
  if (existing) {
    throw new AppError('License number must be unique', 409);
  }

  const licenseExpiry = new Date(payload.licenseExpiry);
  const status = payload.status || DRIVER_STATUSES.AVAILABLE;

  if (status === DRIVER_STATUSES.AVAILABLE && isLicenseExpired(licenseExpiry)) {
    throw new AppError(
      'Cannot set status to Available with an expired license. Use Off Duty or Suspended.',
      400
    );
  }

  return prisma.driver.create({
    data: {
      name: payload.name.trim(),
      licenseNumber,
      licenseCategory: payload.licenseCategory.trim().toUpperCase(),
      licenseExpiry,
      phone: payload.phone.trim(),
      safetyScore: Number(payload.safetyScore ?? 100),
      status,
    },
  });
};

export const updateDriver = async (id, payload) => {
  const existing = await prisma.driver.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Driver not found', 404);
  }

  const data = {};

  if (payload.name !== undefined) data.name = payload.name.trim();
  if (payload.licenseCategory !== undefined) {
    data.licenseCategory = payload.licenseCategory.trim().toUpperCase();
  }
  if (payload.phone !== undefined) data.phone = payload.phone.trim();
  if (payload.safetyScore !== undefined) data.safetyScore = Number(payload.safetyScore);

  if (payload.licenseNumber !== undefined) {
    const licenseNumber = normalizeLicense(payload.licenseNumber);
    if (licenseNumber !== existing.licenseNumber) {
      const clash = await prisma.driver.findUnique({ where: { licenseNumber } });
      if (clash) {
        throw new AppError('License number must be unique', 409);
      }
    }
    data.licenseNumber = licenseNumber;
  }

  if (payload.licenseExpiry !== undefined) {
    data.licenseExpiry = new Date(payload.licenseExpiry);
  }

  const nextExpiry = data.licenseExpiry || existing.licenseExpiry;
  const nextStatus = payload.status !== undefined ? payload.status : existing.status;

  if (payload.status !== undefined) {
    if (
      existing.status === DRIVER_STATUSES.ON_TRIP &&
      payload.status === DRIVER_STATUSES.AVAILABLE
    ) {
      const activeTrip = await prisma.trip.findFirst({
        where: { driverId: id, status: 'DISPATCHED' },
      });
      if (activeTrip) {
        throw new AppError(
          'Driver is on an active trip. Complete or cancel the trip first.',
          400
        );
      }
    }

    if (payload.status === DRIVER_STATUSES.AVAILABLE && isLicenseExpired(nextExpiry)) {
      throw new AppError(
        'Cannot set status to Available with an expired license. Renew the license first.',
        400
      );
    }

    data.status = payload.status;
  } else if (isLicenseExpired(nextExpiry) && existing.status === DRIVER_STATUSES.AVAILABLE) {
    // Auto demote available drivers when license is updated to expired
    data.status = DRIVER_STATUSES.OFF_DUTY;
  }

  if (
    data.licenseExpiry &&
    isLicenseExpired(data.licenseExpiry) &&
    nextStatus === DRIVER_STATUSES.AVAILABLE &&
    payload.status === undefined
  ) {
    data.status = DRIVER_STATUSES.OFF_DUTY;
  }

  return prisma.driver.update({
    where: { id },
    data,
  });
};

export const deleteDriver = async (id) => {
  const existing = await prisma.driver.findUnique({
    where: { id },
    include: {
      trips: { where: { status: { in: ['DRAFT', 'DISPATCHED'] } }, take: 1 },
    },
  });

  if (!existing) {
    throw new AppError('Driver not found', 404);
  }

  if (existing.status === DRIVER_STATUSES.ON_TRIP) {
    throw new AppError('Cannot delete a driver who is currently on trip', 400);
  }

  if (existing.trips.length > 0) {
    throw new AppError('Cannot delete a driver with draft or active trips', 400);
  }

  const historyCount = await prisma.trip.count({ where: { driverId: id } });
  if (historyCount > 0) {
    return prisma.driver.update({
      where: { id },
      data: { status: DRIVER_STATUSES.SUSPENDED },
    });
  }

  // Unlink user account if linked
  await prisma.user.updateMany({
    where: { driverId: id },
    data: { driverId: null },
  });

  await prisma.driver.delete({ where: { id } });
  return { id, deleted: true };
};

export const getDriverOptions = async ({ dispatchableOnly = false } = {}) => {
  const where = {};

  if (dispatchableOnly) {
    // Free drivers only: Available, valid license, not on an active trip
    where.status = DRIVER_STATUSES.AVAILABLE;
    where.licenseExpiry = { gte: new Date() };
    where.trips = {
      none: { status: TRIP_STATUSES.DISPATCHED },
    };
  }

  const drivers = await prisma.driver.findMany({
    where,
    select: {
      id: true,
      name: true,
      licenseNumber: true,
      licenseExpiry: true,
      status: true,
      safetyScore: true,
    },
    orderBy: { name: 'asc' },
  });

  return drivers.map((driver) => ({
    ...driver,
    licenseExpired: isLicenseExpired(driver.licenseExpiry),
  }));
};

import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import { hashPassword } from '../utils/password.js';
import { ROLES } from '../utils/constants.js';

const sanitize = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  driverId: user.driverId,
  failedLoginAttempts: user.failedLoginAttempts ?? 0,
  lockedUntil: user.lockedUntil || null,
  isLocked: Boolean(user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()),
  driver: user.driver || null,
  createdAt: user.createdAt,
});

export const listUsers = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;
  const where = {};
  if (query.role) where.role = query.role;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        driverId: true,
        failedLoginAttempts: true,
        lockedUntil: true,
        createdAt: true,
        driver: {
          select: { id: true, name: true, licenseNumber: true, status: true },
        },
      },
    }),
  ]);

  return {
    items: items.map(sanitize),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const createUser = async (payload) => {
  const existing = await prisma.user.findUnique({ where: { email: payload.email.toLowerCase() } });
  if (existing) throw new AppError('Email already registered', 409);

  if (payload.role && !Object.values(ROLES).includes(payload.role)) {
    throw new AppError('Invalid role', 400);
  }

  if (payload.driverId) {
    const driver = await prisma.driver.findUnique({ where: { id: payload.driverId } });
    if (!driver) throw new AppError('Driver not found', 404);
    const linked = await prisma.user.findUnique({ where: { driverId: payload.driverId } });
    if (linked) throw new AppError('Driver already linked to another account', 409);
  }

  if (payload.role === ROLES.DRIVER && !payload.driverId) {
    // Driver login accounts should ideally map to a driver profile, but allow create without for flexibility
  }

  const user = await prisma.user.create({
    data: {
      name: payload.name.trim(),
      email: payload.email.toLowerCase().trim(),
      password: await hashPassword(payload.password),
      role: payload.role || ROLES.DRIVER,
      phone: payload.phone || null,
      driverId: payload.driverId || null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
    include: {
      driver: { select: { id: true, name: true, licenseNumber: true, status: true } },
    },
  });

  return sanitize(user);
};

export const updateUser = async (id, payload, actorId) => {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  const data = {};
  if (payload.name) data.name = payload.name.trim();
  if (payload.phone !== undefined) data.phone = payload.phone;
  if (payload.role) {
    if (!Object.values(ROLES).includes(payload.role)) throw new AppError('Invalid role', 400);
    data.role = payload.role;
  }
  if (payload.isActive !== undefined) {
    if (id === actorId && payload.isActive === false) {
      throw new AppError('You cannot deactivate your own account', 400);
    }
    data.isActive = Boolean(payload.isActive);
  }
  if (payload.driverId !== undefined) {
    if (payload.driverId) {
      const driver = await prisma.driver.findUnique({ where: { id: payload.driverId } });
      if (!driver) throw new AppError('Driver not found', 404);
      const linked = await prisma.user.findFirst({
        where: { driverId: payload.driverId, NOT: { id } },
      });
      if (linked) throw new AppError('Driver already linked to another account', 409);
    }
    data.driverId = payload.driverId || null;
  }
  if (payload.password) {
    if (String(payload.password).length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }
    data.password = await hashPassword(payload.password);
    data.failedLoginAttempts = 0;
    data.lockedUntil = null;
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    include: {
      driver: { select: { id: true, name: true, licenseNumber: true, status: true } },
    },
  });

  if (payload.password) {
    await prisma.refreshToken.updateMany({
      where: { userId: id, revoked: false },
      data: { revoked: true },
    });
  }

  return sanitize(user);
};

export const unlockUser = async (id) => {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  const user = await prisma.user.update({
    where: { id },
    data: { failedLoginAttempts: 0, lockedUntil: null },
    include: {
      driver: { select: { id: true, name: true, licenseNumber: true, status: true } },
    },
  });

  return sanitize(user);
};

export const resetUserPassword = async (id, newPassword) => {
  if (!newPassword || String(newPassword).length < 8) {
    throw new AppError('Password must be at least 8 characters', 400);
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  const user = await prisma.user.update({
    where: { id },
    data: {
      password: await hashPassword(newPassword),
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
    include: {
      driver: { select: { id: true, name: true, licenseNumber: true, status: true } },
    },
  });

  await prisma.refreshToken.updateMany({
    where: { userId: id, revoked: false },
    data: { revoked: true },
  });

  return sanitize(user);
};

export const globalSearch = async (q) => {
  if (!q || q.trim().length < 2) {
    return { vehicles: [], drivers: [], trips: [] };
  }

  const term = q.trim();
  const [vehicles, drivers, trips] = await Promise.all([
    prisma.vehicle.findMany({
      where: {
        OR: [
          { registrationNumber: { contains: term, mode: 'insensitive' } },
          { vehicleName: { contains: term, mode: 'insensitive' } },
          { region: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 8,
      select: { id: true, registrationNumber: true, vehicleName: true, status: true },
    }),
    prisma.driver.findMany({
      where: {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { licenseNumber: { contains: term, mode: 'insensitive' } },
          { phone: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 8,
      select: { id: true, name: true, licenseNumber: true, status: true },
    }),
    prisma.trip.findMany({
      where: {
        OR: [
          { source: { contains: term, mode: 'insensitive' } },
          { destination: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 8,
      select: { id: true, source: true, destination: true, status: true },
    }),
  ]);

  return { vehicles, drivers, trips };
};

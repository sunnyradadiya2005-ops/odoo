import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

const DEFAULT_CONFIG = {
  id: 'default',
  maxLoginAttempts: 5,
  lockoutMinutes: 30,
};

export const ensureSystemConfig = async () => {
  return prisma.systemConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: DEFAULT_CONFIG,
  });
};

export const getLoginPolicy = async () => {
  const config = await ensureSystemConfig();
  return {
    maxLoginAttempts: config.maxLoginAttempts,
    lockoutMinutes: config.lockoutMinutes,
  };
};

export const getSystemConfig = async () => {
  const config = await ensureSystemConfig();
  return {
    id: config.id,
    maxLoginAttempts: config.maxLoginAttempts,
    lockoutMinutes: config.lockoutMinutes,
    updatedAt: config.updatedAt,
  };
};

export const updateSystemConfig = async (payload) => {
  const maxLoginAttempts = Number(payload.maxLoginAttempts);
  const lockoutMinutes = Number(payload.lockoutMinutes);

  if (!Number.isInteger(maxLoginAttempts) || maxLoginAttempts < 1 || maxLoginAttempts > 20) {
    throw new AppError('Max login attempts must be an integer between 1 and 20', 400);
  }

  if (!Number.isInteger(lockoutMinutes) || lockoutMinutes < 1 || lockoutMinutes > 1440) {
    throw new AppError('Lockout minutes must be an integer between 1 and 1440', 400);
  }

  const config = await prisma.systemConfig.upsert({
    where: { id: 'default' },
    update: { maxLoginAttempts, lockoutMinutes },
    create: {
      id: 'default',
      maxLoginAttempts,
      lockoutMinutes,
    },
  });

  return {
    id: config.id,
    maxLoginAttempts: config.maxLoginAttempts,
    lockoutMinutes: config.lockoutMinutes,
    updatedAt: config.updatedAt,
  };
};

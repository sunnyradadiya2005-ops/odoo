import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getRefreshExpiryDate,
} from '../utils/jwt.js';
import { ROLES } from '../utils/constants.js';
import { getLoginPolicy } from './systemConfigService.js';

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  driverId: user.driverId,
  failedLoginAttempts: user.failedLoginAttempts ?? 0,
  lockedUntil: user.lockedUntil || null,
  createdAt: user.createdAt,
});

const buildTokenPayload = (user) => ({
  sub: user.id,
  email: user.email,
  role: user.role,
  driverId: user.driverId,
});

const issueTokenPair = async (user) => {
  const payload = buildTokenPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      token: hashToken(refreshToken),
      userId: user.id,
      expiresAt: getRefreshExpiryDate(),
    },
  });

  return { accessToken, refreshToken };
};

const isCurrentlyLocked = (user) =>
  Boolean(user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now());

export const registerUser = async ({ name, email, password, role, phone }) => {
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const allowedRoles = Object.values(ROLES);
  const assignedRole = role && allowedRoles.includes(role) ? role : ROLES.DRIVER;

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: await hashPassword(password),
      role: assignedRole,
      phone: phone || null,
    },
  });

  const tokens = await issueTokenPair(user);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

export const loginUser = async ({ email, password }) => {
  const policy = await getLoginPolicy();
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact an administrator.', 403);
  }

  if (isCurrentlyLocked(user)) {
    throw new AppError(
      `Invalid credentials. Account locked after ${policy.maxLoginAttempts} failed attempts. Contact an administrator.`,
      423,
      null,
      {
        locked: true,
        lockedUntil: user.lockedUntil,
        maxLoginAttempts: policy.maxLoginAttempts,
      }
    );
  }

  // Clear expired lock automatically
  if (user.lockedUntil && !isCurrentlyLocked(user)) {
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    const nextAttempts = (user.failedLoginAttempts || 0) + 1;
    const shouldLock = nextAttempts >= policy.maxLoginAttempts;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + policy.lockoutMinutes * 60 * 1000)
      : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: shouldLock ? nextAttempts : nextAttempts,
        lockedUntil,
      },
    });

    if (shouldLock) {
      throw new AppError(
        `Invalid credentials. Account locked after ${policy.maxLoginAttempts} failed attempts.`,
        423,
        null,
        {
          locked: true,
          lockedUntil,
          failedLoginAttempts: nextAttempts,
          maxLoginAttempts: policy.maxLoginAttempts,
          remainingAttempts: 0,
        }
      );
    }

    const remaining = Math.max(policy.maxLoginAttempts - nextAttempts, 0);
    throw new AppError('Invalid email or password', 401, null, {
      locked: false,
      failedLoginAttempts: nextAttempts,
      maxLoginAttempts: policy.maxLoginAttempts,
      remainingAttempts: remaining,
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: 0, lockedUntil: null },
  });

  const tokens = await issueTokenPair(user);

  return {
    user: sanitizeUser({ ...user, failedLoginAttempts: 0, lockedUntil: null }),
    ...tokens,
  };
};

export const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is required', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { token: tokenHash },
    include: { user: true },
  });

  if (!stored || stored.revoked) {
    throw new AppError('Refresh token has been revoked', 401);
  }

  if (stored.expiresAt < new Date()) {
    throw new AppError('Refresh token has expired', 401);
  }

  if (!stored.user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  if (isCurrentlyLocked(stored.user)) {
    throw new AppError('Account is locked. Contact an administrator.', 423);
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revoked: true },
  });

  const tokens = await issueTokenPair(stored.user);

  return {
    user: sanitizeUser(stored.user),
    ...tokens,
  };
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;

  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { token: tokenHash, revoked: false },
    data: { revoked: true },
  });
};

export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      driver: {
        select: {
          id: true,
          name: true,
          licenseNumber: true,
          licenseExpiry: true,
          status: true,
          safetyScore: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return {
    ...sanitizeUser(user),
    driver: user.driver,
  };
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await comparePassword(currentPassword, user.password);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: await hashPassword(newPassword),
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  await prisma.refreshToken.updateMany({
    where: { userId, revoked: false },
    data: { revoked: true },
  });
};

import { verifyAccessToken } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';
import prisma from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ROLE_PERMISSIONS, ROLES } from '../utils/constants.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = header.split(' ')[1];
  let decoded;

  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      isActive: true,
      driverId: true,
    },
  });

  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  req.user = user;
  next();
});

/**
 * Restrict by role name(s).
 * Usage: authorize(ROLES.ADMIN, ROLES.FLEET_MANAGER)
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (req.user.role === ROLES.ADMIN) {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };
};

/**
 * Restrict by permission resource keys from ROLE_PERMISSIONS.
 * Usage: requirePermission('vehicles')
 */
export const requirePermission = (...resources) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const permissions = ROLE_PERMISSIONS[req.user.role] || [];

    if (permissions.includes('*')) {
      return next();
    }

    const allowed = resources.some((resource) =>
      permissions.some(
        (perm) =>
          perm === resource ||
          perm.startsWith(`${resource}:`) ||
          resource.startsWith(`${perm}:`)
      )
    );

    if (!allowed) {
      return next(new AppError('You do not have permission to access this resource', 403));
    }

    return next();
  };
};

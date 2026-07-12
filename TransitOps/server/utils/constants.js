/**
 * Domain enums & helpers shared across services/controllers.
 * Mirrors Prisma enums for API responses and frontend contracts.
 */

export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  FLEET_MANAGER: 'FLEET_MANAGER',
  DRIVER: 'DRIVER',
  SAFETY_OFFICER: 'SAFETY_OFFICER',
  FINANCIAL_ANALYST: 'FINANCIAL_ANALYST',
});

export const VEHICLE_STATUSES = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  ON_TRIP: 'ON_TRIP',
  IN_SHOP: 'IN_SHOP',
  RETIRED: 'RETIRED',
});

export const DRIVER_STATUSES = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  ON_TRIP: 'ON_TRIP',
  OFF_DUTY: 'OFF_DUTY',
  SUSPENDED: 'SUSPENDED',
});

export const TRIP_STATUSES = Object.freeze({
  DRAFT: 'DRAFT',
  DISPATCHED: 'DISPATCHED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

export const MAINTENANCE_STATUSES = Object.freeze({
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
});

export const EXPENSE_CATEGORIES = Object.freeze({
  FUEL: 'FUEL',
  MAINTENANCE: 'MAINTENANCE',
  TOLL: 'TOLL',
  OTHER: 'OTHER',
});

/** Role → allowed resource keys for RBAC middleware */
export const ROLE_PERMISSIONS = Object.freeze({
  ADMIN: ['*'],
  FLEET_MANAGER: ['dashboard', 'vehicles', 'trips', 'maintenance'],
  DRIVER: ['trips:own', 'profile'],
  SAFETY_OFFICER: ['drivers', 'licenses', 'reports'],
  FINANCIAL_ANALYST: ['expenses', 'fuel', 'analytics', 'reports'],
});

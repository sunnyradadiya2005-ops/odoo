export const ROLES = {
  ADMIN: 'ADMIN',
  FLEET_MANAGER: 'FLEET_MANAGER',
  DRIVER: 'DRIVER',
  SAFETY_OFFICER: 'SAFETY_OFFICER',
  FINANCIAL_ANALYST: 'FINANCIAL_ANALYST',
};

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  FLEET_MANAGER: 'Fleet Manager',
  DRIVER: 'Driver',
  SAFETY_OFFICER: 'Safety Officer',
  FINANCIAL_ANALYST: 'Financial Analyst',
};

/** Wireframe display alias */
export const ROLE_UI_ALIAS = {
  FLEET_MANAGER: 'Dispatcher',
};

export const ROUTE_ACCESS = {
  '/': ['ADMIN', 'FLEET_MANAGER', 'DRIVER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'],
  '/drivers': ['ADMIN', 'SAFETY_OFFICER'],
  '/trips': ['ADMIN', 'FLEET_MANAGER', 'DRIVER'],
  '/maintenance': ['ADMIN', 'FLEET_MANAGER'],
  '/fuel': ['ADMIN', 'FINANCIAL_ANALYST'],
  '/expenses': ['ADMIN', 'FINANCIAL_ANALYST'],
  '/fuel-expenses': ['ADMIN', 'FINANCIAL_ANALYST'],
  '/reports': ['ADMIN', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'],
  '/users': ['ADMIN'],
  '/settings': ['ADMIN', 'FLEET_MANAGER', 'DRIVER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'],
  '/profile': ['ADMIN', 'FLEET_MANAGER', 'DRIVER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'],
  '/vehicles': ['ADMIN', 'FLEET_MANAGER'],
  '/dashboard': ['ADMIN', 'FLEET_MANAGER'],
};

export const canAccessRoute = (role, path) => {
  if (!role) return false;
  if (role === ROLES.ADMIN) return true;
  const base = '/' + (path.split('/').filter(Boolean)[0] || '');
  const normalized = base === '/' ? '/dashboard' : base;
  const allowed = ROUTE_ACCESS[normalized] || ROUTE_ACCESS[path];
  if (!allowed) return true;
  return allowed.includes(role);
};

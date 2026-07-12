import { ROLES } from './roles';

export const getHomePathForRole = (role) => {
  switch (role) {
    case ROLES.DRIVER:
      return '/trips';
    case ROLES.SAFETY_OFFICER:
      return '/drivers';
    case ROLES.FINANCIAL_ANALYST:
      return '/expenses';
    case ROLES.FLEET_MANAGER:
    case ROLES.ADMIN:
    default:
      return '/dashboard';
  }
};

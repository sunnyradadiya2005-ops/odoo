import prisma from '../config/db.js';
import {
  VEHICLE_STATUSES,
  DRIVER_STATUSES,
  TRIP_STATUSES,
  MAINTENANCE_STATUSES,
} from '../utils/constants.js';

const monthKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const lastNMonths = (n = 6) => {
  const months = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-US', { month: 'short', year: '2-digit' }),
    });
  }
  return months;
};

export const getDashboardStats = async () => {
  const [
    vehicleGroups,
    driverGroups,
    tripGroups,
    maintenanceOpen,
    vehiclesTotal,
    recentNotifications,
    trips,
    fuelLogs,
    expenses,
    maintenanceLogs,
  ] = await Promise.all([
    prisma.vehicle.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.driver.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.trip.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.maintenance.count({ where: { status: MAINTENANCE_STATUSES.OPEN } }),
    prisma.vehicle.count(),
    prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        title: true,
        message: true,
        type: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.trip.findMany({
      where: {
        OR: [
          { dispatchDate: { not: null } },
          { completionDate: { not: null } },
          { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1) } },
        ],
      },
      select: {
        status: true,
        dispatchDate: true,
        completionDate: true,
        createdAt: true,
      },
    }),
    prisma.fuelLog.findMany({
      where: {
        date: { gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1) },
      },
      select: { cost: true, date: true },
    }),
    prisma.expense.findMany({
      select: { category: true, amount: true },
    }),
    prisma.maintenance.findMany({
      where: {
        startDate: { gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1) },
      },
      select: { cost: true, startDate: true },
    }),
  ]);

  const vehicleCountByStatus = Object.fromEntries(
    vehicleGroups.map((g) => [g.status, g._count._all])
  );
  const driverCountByStatus = Object.fromEntries(
    driverGroups.map((g) => [g.status, g._count._all])
  );
  const tripCountByStatus = Object.fromEntries(
    tripGroups.map((g) => [g.status, g._count._all])
  );

  const available = vehicleCountByStatus[VEHICLE_STATUSES.AVAILABLE] || 0;
  const onTrip = vehicleCountByStatus[VEHICLE_STATUSES.ON_TRIP] || 0;
  const inShop = vehicleCountByStatus[VEHICLE_STATUSES.IN_SHOP] || 0;
  const retired = vehicleCountByStatus[VEHICLE_STATUSES.RETIRED] || 0;
  const activeVehicles = available + onTrip + inShop;

  const operable = Math.max(vehiclesTotal - retired, 0);
  const fleetUtilization =
    operable === 0 ? 0 : Math.round(((onTrip / operable) * 100 + Number.EPSILON) * 10) / 10;

  const cards = {
    activeVehicles,
    availableVehicles: available,
    maintenance: inShop || maintenanceOpen,
    retired,
    driversOnDuty: driverCountByStatus[DRIVER_STATUSES.ON_TRIP] || 0,
    tripsRunning: tripCountByStatus[TRIP_STATUSES.DISPATCHED] || 0,
    pendingTrips: tripCountByStatus[TRIP_STATUSES.DRAFT] || 0,
    fleetUtilization,
  };

  const months = lastNMonths(6);

  const tripsPerMonthMap = Object.fromEntries(months.map((m) => [m.key, 0]));
  trips.forEach((trip) => {
    const ref = trip.completionDate || trip.dispatchDate || trip.createdAt;
    const key = monthKey(ref);
    if (key in tripsPerMonthMap) tripsPerMonthMap[key] += 1;
  });

  const fuelCostMap = Object.fromEntries(months.map((m) => [m.key, 0]));
  fuelLogs.forEach((log) => {
    const key = monthKey(log.date);
    if (key in fuelCostMap) fuelCostMap[key] += Number(log.cost) || 0;
  });

  const maintenanceCostMap = Object.fromEntries(months.map((m) => [m.key, 0]));
  maintenanceLogs.forEach((log) => {
    const key = monthKey(log.startDate);
    if (key in maintenanceCostMap) maintenanceCostMap[key] += Number(log.cost) || 0;
  });

  const expenseBreakdown = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
    return acc;
  }, {});

  const charts = {
    tripsPerMonth: {
      labels: months.map((m) => m.label),
      values: months.map((m) => tripsPerMonthMap[m.key]),
    },
    fuelCost: {
      labels: months.map((m) => m.label),
      values: months.map((m) => Math.round(fuelCostMap[m.key] * 100) / 100),
    },
    maintenanceCost: {
      labels: months.map((m) => m.label),
      values: months.map((m) => Math.round(maintenanceCostMap[m.key] * 100) / 100),
    },
    expenseBreakdown: {
      labels: Object.keys(expenseBreakdown),
      values: Object.values(expenseBreakdown).map((v) => Math.round(v * 100) / 100),
    },
    vehicleStatus: {
      labels: Object.values(VEHICLE_STATUSES),
      values: Object.values(VEHICLE_STATUSES).map((s) => vehicleCountByStatus[s] || 0),
    },
    driverStatus: {
      labels: Object.values(DRIVER_STATUSES),
      values: Object.values(DRIVER_STATUSES).map((s) => driverCountByStatus[s] || 0),
    },
  };

  const recentTrips = await prisma.trip.findMany({
    orderBy: { createdAt: 'desc' },
    take: 6,
    include: {
      vehicle: { select: { registrationNumber: true, vehicleName: true } },
      driver: { select: { name: true } },
    },
  });

  return {
    cards,
    charts,
    recentTrips,
    notifications: recentNotifications,
    generatedAt: new Date().toISOString(),
  };
};

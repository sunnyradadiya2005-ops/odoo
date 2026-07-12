import PDFDocument from 'pdfkit';
import { Parser as Json2csvParser } from 'json2csv';
import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import { VEHICLE_STATUSES } from '../utils/constants.js';

const sum = (arr, key) => arr.reduce((acc, item) => acc + Number(item[key] || 0), 0);

export const getOperationalReports = async () => {
  const [vehicles, trips, fuelLogs, expenses, maintenance] = await Promise.all([
    prisma.vehicle.findMany(),
    prisma.trip.findMany({ where: { status: 'COMPLETED' } }),
    prisma.fuelLog.findMany({ include: { vehicle: true } }),
    prisma.expense.findMany(),
    prisma.maintenance.findMany(),
  ]);

  const totalDistance = sum(trips, 'actualDistance');
  const totalFuelLiters = sum(fuelLogs, 'liters');
  const totalFuelCost = sum(fuelLogs, 'cost');
  const totalMaintenanceCost = sum(maintenance, 'cost');
  const totalExpense = sum(expenses, 'amount');
  const acquisitionCost = sum(vehicles, 'acquisitionCost');

  const operable = vehicles.filter((v) => v.status !== VEHICLE_STATUSES.RETIRED).length;
  const onTrip = vehicles.filter((v) => v.status === VEHICLE_STATUSES.ON_TRIP).length;
  const fleetUtilization = operable === 0 ? 0 : Math.round((onTrip / operable) * 1000) / 10;

  const fuelEfficiency = totalFuelLiters > 0 ? Math.round((totalDistance / totalFuelLiters) * 100) / 100 : 0;

  const vehicleRoi = vehicles.map((vehicle) => {
    const vFuel = fuelLogs.filter((f) => f.vehicleId === vehicle.id);
    const vMaint = maintenance.filter((m) => m.vehicleId === vehicle.id);
    const vExp = expenses.filter((e) => e.vehicleId === vehicle.id);
    const operatingCost = sum(vFuel, 'cost') + sum(vMaint, 'cost') + sum(vExp, 'amount');
    const vTrips = trips.filter((t) => t.vehicleId === vehicle.id);
    const distance = sum(vTrips, 'actualDistance');
    // Proxy revenue: ₹45 / km completed (hackathon demo metric)
    const revenue = distance * 45;
    const roi =
      vehicle.acquisitionCost > 0
        ? Math.round(((revenue - operatingCost) / vehicle.acquisitionCost) * 1000) / 10
        : 0;

    return {
      vehicleId: vehicle.id,
      registrationNumber: vehicle.registrationNumber,
      vehicleName: vehicle.vehicleName,
      acquisitionCost: vehicle.acquisitionCost,
      operatingCost: Math.round(operatingCost * 100) / 100,
      revenue: Math.round(revenue * 100) / 100,
      distance: Math.round(distance * 100) / 100,
      roi,
    };
  });

  const expenseByCategory = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + Number(item.amount);
    return acc;
  }, {});

  return {
    summary: {
      fuelEfficiencyKmPerLiter: fuelEfficiency,
      totalDistanceKm: Math.round(totalDistance * 100) / 100,
      totalFuelLiters: Math.round(totalFuelLiters * 100) / 100,
      totalFuelCost: Math.round(totalFuelCost * 100) / 100,
      fleetUtilizationPercent: fleetUtilization,
      operationalCost: Math.round((totalFuelCost + totalMaintenanceCost + totalExpense) * 100) / 100,
      maintenanceCost: Math.round(totalMaintenanceCost * 100) / 100,
      expenseTotal: Math.round(totalExpense * 100) / 100,
      estimatedRevenue: Math.round(sum(vehicleRoi, 'revenue') * 100) / 100,
      fleetAcquisitionCost: Math.round(acquisitionCost * 100) / 100,
    },
    expenseByCategory,
    vehicleRoi,
    fuelLogs: fuelLogs.map((f) => ({
      id: f.id,
      date: f.date,
      vehicle: f.vehicle?.registrationNumber,
      liters: f.liters,
      cost: f.cost,
    })),
    maintenance: maintenance.map((m) => ({
      id: m.id,
      vehicleId: m.vehicleId,
      type: m.maintenanceType,
      cost: m.cost,
      status: m.status,
      startDate: m.startDate,
      endDate: m.endDate,
    })),
  };
};

export const exportReportsCsv = async (type = 'summary') => {
  const data = await getOperationalReports();

  let rows;
  let fields;

  if (type === 'vehicle-roi') {
    rows = data.vehicleRoi;
    fields = ['registrationNumber', 'vehicleName', 'acquisitionCost', 'operatingCost', 'revenue', 'distance', 'roi'];
  } else if (type === 'fuel') {
    rows = data.fuelLogs;
    fields = ['date', 'vehicle', 'liters', 'cost'];
  } else if (type === 'maintenance') {
    rows = data.maintenance;
    fields = ['type', 'cost', 'status', 'startDate', 'endDate', 'vehicleId'];
  } else {
    rows = [data.summary];
    fields = Object.keys(data.summary);
  }

  const parser = new Json2csvParser({ fields });
  return parser.parse(rows);
};

export const exportReportsPdf = async () => {
  const data = await getOperationalReports();

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).fillColor('#0B3A5C').text('TransitOps Operational Report', { align: 'left' });
      doc.moveDown(0.3);
      doc.fontSize(10).fillColor('#5a6b7c').text(`Generated ${new Date().toLocaleString()}`);
      doc.moveDown();

      doc.fontSize(14).fillColor('#0B3A5C').text('Summary');
      doc.moveDown(0.5);
      doc.fontSize(11).fillColor('#1a2b3c');

      Object.entries(data.summary).forEach(([key, value]) => {
        doc.text(`${key}: ${value}`);
      });

      doc.moveDown();
      doc.fontSize(14).fillColor('#0B3A5C').text('Vehicle ROI (top 10)');
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#1a2b3c');

      data.vehicleRoi.slice(0, 10).forEach((row) => {
        doc.text(
          `${row.registrationNumber} | ROI ${row.roi}% | Rev ${row.revenue} | OpCost ${row.operatingCost}`
        );
      });

      doc.end();
    } catch (error) {
      reject(new AppError('Failed to generate PDF', 500));
    }
  });
};

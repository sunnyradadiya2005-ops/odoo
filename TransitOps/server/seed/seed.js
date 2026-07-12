import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

async function main() {
  console.log('Clearing existing data...');

  await prisma.refreshToken.deleteMany();
  await prisma.document.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.maintenance.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.user.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();

  console.log('Seeding original TransitOps fleet data...');

  const password = await bcrypt.hash('TransitOps@2026', 12);

  const vehiclesData = [
    {
      registrationNumber: 'GJ01AB4521',
      vehicleName: 'VAN-05',
      vehicleModel: 'Tata Ace Gold',
      vehicleType: 'VAN',
      capacity: 500,
      odometer: 74000,
      acquisitionCost: 620000,
      status: 'AVAILABLE',
      region: 'Gandhinagar',
    },
    {
      registrationNumber: 'GJ01AB9982',
      vehicleName: 'TRUCK-11',
      vehicleModel: 'Ashok Leyland 1616',
      vehicleType: 'TRUCK',
      capacity: 5000,
      odometer: 182000,
      acquisitionCost: 2450000,
      status: 'AVAILABLE',
      region: 'Ahmedabad',
    },
    {
      registrationNumber: 'GJ01AB1120',
      vehicleName: 'MINI-03',
      vehicleModel: 'Mahindra Bolero Pickup',
      vehicleType: 'PICKUP',
      capacity: 1000,
      odometer: 66000,
      acquisitionCost: 410000,
      status: 'IN_SHOP',
      region: 'Gandhinagar',
    },
    {
      registrationNumber: 'GJ01AB0008',
      vehicleName: 'VAN-09',
      vehicleModel: 'Force Traveller',
      vehicleType: 'VAN',
      capacity: 750,
      odometer: 241900,
      acquisitionCost: 590000,
      status: 'RETIRED',
      region: 'Sanand',
    },
    {
      registrationNumber: 'GJ01AB3304',
      vehicleName: 'TRUCK-04',
      vehicleModel: 'Tata Prima 2825',
      vehicleType: 'TRUCK',
      capacity: 8000,
      odometer: 95400,
      acquisitionCost: 2850000,
      status: 'AVAILABLE',
      region: 'Vatva',
    },
    {
      registrationNumber: 'GJ01AB7712',
      vehicleName: 'TRK-12',
      vehicleModel: 'BharatBenz 1923C',
      vehicleType: 'TRUCK',
      capacity: 7000,
      odometer: 112300,
      acquisitionCost: 2650000,
      status: 'ON_TRIP',
      region: 'Ahmedabad',
    },
    {
      registrationNumber: 'GJ01AB8806',
      vehicleName: 'MINI-08',
      vehicleModel: 'Isuzu D-Max',
      vehicleType: 'PICKUP',
      capacity: 1200,
      odometer: 48300,
      acquisitionCost: 980000,
      status: 'AVAILABLE',
      region: 'Kalol',
    },
    {
      registrationNumber: 'GJ01AB5501',
      vehicleName: 'TANKER-01',
      vehicleModel: 'Tata LPS 4018',
      vehicleType: 'TANKER',
      capacity: 12000,
      odometer: 156000,
      acquisitionCost: 3200000,
      status: 'AVAILABLE',
      region: 'Mansa',
    },
    {
      registrationNumber: 'GJ01AB2207',
      vehicleName: 'BUS-07',
      vehicleModel: 'Ashok Leyland Sunshine',
      vehicleType: 'BUS',
      capacity: 2000,
      odometer: 210000,
      acquisitionCost: 1800000,
      status: 'AVAILABLE',
      region: 'Gandhinagar',
    },
    {
      registrationNumber: 'GJ01AB4415',
      vehicleName: 'TRAILER-15',
      vehicleModel: 'Volvo FH 440',
      vehicleType: 'TRAILER',
      capacity: 18000,
      odometer: 89000,
      acquisitionCost: 4500000,
      status: 'AVAILABLE',
      region: 'Ahmedabad',
    },
  ];

  const vehicles = [];
  for (const data of vehiclesData) {
    vehicles.push(await prisma.vehicle.create({ data }));
  }

  const driversData = [
    {
      name: 'Alex Patel',
      licenseNumber: 'GJ1420110088213',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(900),
      phone: '9876543210',
      safetyScore: 96,
      status: 'AVAILABLE',
    },
    {
      name: 'John Mehta',
      licenseNumber: 'GJ1420110044120',
      licenseCategory: 'HMV',
      licenseExpiry: daysAgo(40),
      phone: '9876511220',
      safetyScore: 81,
      status: 'SUSPENDED',
    },
    {
      name: 'Priya Shah',
      licenseNumber: 'GJ1420110077031',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(420),
      phone: '9876533440',
      safetyScore: 99,
      status: 'ON_TRIP',
    },
    {
      name: 'Suresh Rana',
      licenseNumber: 'GJ1420110090045',
      licenseCategory: 'HMV',
      licenseExpiry: daysFromNow(600),
      phone: '9876555660',
      safetyScore: 88,
      status: 'OFF_DUTY',
    },
    {
      name: 'Ravi Joshi',
      licenseNumber: 'GJ1420120011223',
      licenseCategory: 'HGMV',
      licenseExpiry: daysFromNow(5),
      phone: '9876577880',
      safetyScore: 92,
      status: 'AVAILABLE',
    },
    {
      name: 'Neha Desai',
      licenseNumber: 'GJ1420120033445',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(720),
      phone: '9876599001',
      safetyScore: 95,
      status: 'AVAILABLE',
    },
    {
      name: 'Amit Trivedi',
      licenseNumber: 'GJ1420130055667',
      licenseCategory: 'HMV',
      licenseExpiry: daysFromNow(310),
      phone: '9876500112',
      safetyScore: 87,
      status: 'AVAILABLE',
    },
    {
      name: 'Kiran Solanki',
      licenseNumber: 'GJ1420130077889',
      licenseCategory: 'TRANS',
      licenseExpiry: daysFromNow(480),
      phone: '9876522334',
      safetyScore: 91,
      status: 'AVAILABLE',
    },
    {
      name: 'Deepak Chauhan',
      licenseNumber: 'GJ1420140099110',
      licenseCategory: 'HPMV',
      licenseExpiry: daysFromNow(200),
      phone: '9876544556',
      safetyScore: 84,
      status: 'AVAILABLE',
    },
    {
      name: 'Meera Bhatt',
      licenseNumber: 'GJ1420140022334',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(850),
      phone: '9876566778',
      safetyScore: 97,
      status: 'AVAILABLE',
    },
    {
      name: 'Vikram Jadeja',
      licenseNumber: 'GJ1420150044556',
      licenseCategory: 'HMV',
      licenseExpiry: daysFromNow(150),
      phone: '9876588990',
      safetyScore: 89,
      status: 'AVAILABLE',
    },
    {
      name: 'Anjali Pandya',
      licenseNumber: 'GJ1420150066778',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(540),
      phone: '9876512345',
      safetyScore: 93,
      status: 'AVAILABLE',
    },
    {
      name: 'Hardik Gohil',
      licenseNumber: 'GJ1420160088990',
      licenseCategory: 'HGMV',
      licenseExpiry: daysFromNow(365),
      phone: '9876534567',
      safetyScore: 86,
      status: 'AVAILABLE',
    },
    {
      name: 'Pooja Parmar',
      licenseNumber: 'GJ1420160012345',
      licenseCategory: 'LMV',
      licenseExpiry: daysFromNow(700),
      phone: '9876556789',
      safetyScore: 94,
      status: 'AVAILABLE',
    },
    {
      name: 'Rajesh Zala',
      licenseNumber: 'GJ1420170034567',
      licenseCategory: 'HMV',
      licenseExpiry: daysFromNow(280),
      phone: '9876578901',
      safetyScore: 90,
      status: 'AVAILABLE',
    },
  ];

  const drivers = [];
  for (const data of driversData) {
    drivers.push(await prisma.driver.create({ data }));
  }

  const users = [
    {
      name: 'Raven Kapoor',
      email: 'raven.k@transitops.in',
      password,
      role: 'ADMIN',
      phone: '9000000001',
    },
    {
      name: 'Fleet Manager',
      email: 'fleet@transitops.in',
      password,
      role: 'FLEET_MANAGER',
      phone: '9000000002',
    },
    {
      name: 'Dispatcher Desk',
      email: 'dispatch@transitops.in',
      password,
      role: 'FLEET_MANAGER',
      phone: '9000000003',
    },
    {
      name: 'Safety Officer',
      email: 'safety@transitops.in',
      password,
      role: 'SAFETY_OFFICER',
      phone: '9000000004',
    },
    {
      name: 'Financial Analyst',
      email: 'finance@transitops.in',
      password,
      role: 'FINANCIAL_ANALYST',
      phone: '9000000005',
    },
    {
      name: 'Alex Patel',
      email: 'alex.driver@transitops.in',
      password,
      role: 'DRIVER',
      phone: drivers[0].phone,
      driverId: drivers[0].id,
    },
    {
      name: 'Priya Shah',
      email: 'priya.driver@transitops.in',
      password,
      role: 'DRIVER',
      phone: drivers[2].phone,
      driverId: drivers[2].id,
    },
  ];

  const createdUsers = [];
  for (const data of users) {
    createdUsers.push(await prisma.user.create({ data }));
  }

  const tripsData = [
    {
      vehicleId: vehicles[5].id, // TRK-12 ON_TRIP
      driverId: drivers[2].id, // Priya ON_TRIP
      source: 'Gandhinagar Depot',
      destination: 'Ahmedabad Hub',
      cargoWeight: 4200,
      plannedDistance: 38,
      actualDistance: null,
      fuelConsumed: null,
      status: 'DISPATCHED',
      dispatchDate: daysAgo(0),
      notes: 'Live board trip TR001',
    },
    {
      vehicleId: vehicles[0].id,
      driverId: drivers[0].id,
      source: 'Vatva Industrial Area',
      destination: 'Sanand Warehouse',
      cargoWeight: 450,
      plannedDistance: 52,
      status: 'DRAFT',
      notes: 'Awaiting final checklist',
    },
    {
      vehicleId: vehicles[4].id,
      driverId: drivers[3].id,
      source: 'Mansa',
      destination: 'Kalol Depot',
      cargoWeight: 3500,
      plannedDistance: 28,
      status: 'CANCELLED',
      notes: 'Vehicle diverted to shop',
    },
    {
      vehicleId: vehicles[1].id,
      driverId: drivers[6].id,
      source: 'Gandhinagar Depot',
      destination: 'Ahmedabad Hub',
      cargoWeight: 3800,
      plannedDistance: 40,
      actualDistance: 42,
      fuelConsumed: 18,
      status: 'COMPLETED',
      dispatchDate: daysAgo(3),
      completionDate: daysAgo(2),
      notes: 'Completed on schedule',
    },
    {
      vehicleId: vehicles[6].id,
      driverId: drivers[5].id,
      source: 'Sanand Warehouse',
      destination: 'Vatva Industrial Area',
      cargoWeight: 900,
      plannedDistance: 55,
      actualDistance: 57,
      fuelConsumed: 12,
      status: 'COMPLETED',
      dispatchDate: daysAgo(5),
      completionDate: daysAgo(4),
    },
    {
      vehicleId: vehicles[7].id,
      driverId: drivers[7].id,
      source: 'Kalol Depot',
      destination: 'Gandhinagar Depot',
      cargoWeight: 6000,
      plannedDistance: 22,
      status: 'DRAFT',
    },
    {
      vehicleId: vehicles[8].id,
      driverId: drivers[9].id,
      source: 'Ahmedabad Hub',
      destination: 'Mansa',
      cargoWeight: 1500,
      plannedDistance: 48,
      actualDistance: 49,
      fuelConsumed: 22,
      status: 'COMPLETED',
      dispatchDate: daysAgo(8),
      completionDate: daysAgo(7),
    },
    {
      vehicleId: vehicles[9].id,
      driverId: drivers[10].id,
      source: 'Gandhinagar Depot',
      destination: 'Sanand Warehouse',
      cargoWeight: 10000,
      plannedDistance: 61,
      actualDistance: 63,
      fuelConsumed: 35,
      status: 'COMPLETED',
      dispatchDate: daysAgo(10),
      completionDate: daysAgo(9),
    },
  ];

  const trips = [];
  for (const data of tripsData) {
    trips.push(await prisma.trip.create({ data }));
  }

  await prisma.maintenance.createMany({
    data: [
      {
        vehicleId: vehicles[2].id,
        maintenanceType: 'ENGINE',
        description: 'Engine repair — injector service',
        cost: 18000,
        status: 'OPEN',
        startDate: daysAgo(2),
      },
      {
        vehicleId: vehicles[0].id,
        maintenanceType: 'ROUTINE',
        description: 'Oil change and filter replacement',
        cost: 2500,
        status: 'CLOSED',
        startDate: daysAgo(12),
        endDate: daysAgo(11),
      },
      {
        vehicleId: vehicles[1].id,
        maintenanceType: 'TIRE',
        description: 'Tyre replace — front axle pair',
        cost: 6200,
        status: 'CLOSED',
        startDate: daysAgo(20),
        endDate: daysAgo(19),
      },
      {
        vehicleId: vehicles[6].id,
        maintenanceType: 'INSPECTION',
        description: 'PUC and fitness inspection',
        cost: 1800,
        status: 'CLOSED',
        startDate: daysAgo(15),
        endDate: daysAgo(15),
      },
    ],
  });

  await prisma.fuelLog.createMany({
    data: [
      {
        vehicleId: vehicles[0].id,
        tripId: trips[3].id,
        liters: 42,
        cost: 3150,
        date: daysAgo(5),
        odometer: 74120,
      },
      {
        vehicleId: vehicles[1].id,
        tripId: trips[3].id,
        liters: 110,
        cost: 8400,
        date: daysAgo(4),
        odometer: 182140,
      },
      {
        vehicleId: vehicles[6].id,
        tripId: trips[4].id,
        liters: 28,
        cost: 2050,
        date: daysAgo(4),
        odometer: 48410,
      },
      {
        vehicleId: vehicles[5].id,
        tripId: trips[0].id,
        liters: 65,
        cost: 4875,
        date: daysAgo(1),
        odometer: 112450,
      },
      {
        vehicleId: vehicles[7].id,
        liters: 90,
        cost: 6750,
        date: daysAgo(6),
        odometer: 156200,
      },
    ],
  });

  await prisma.expense.createMany({
    data: [
      {
        vehicleId: vehicles[0].id,
        category: 'TOLL',
        amount: 120,
        description: 'SG Highway toll — TR001 corridor',
        date: daysAgo(2),
      },
      {
        vehicleId: vehicles[5].id,
        category: 'TOLL',
        amount: 340,
        description: 'Expressway toll',
        date: daysAgo(1),
      },
      {
        vehicleId: vehicles[5].id,
        category: 'OTHER',
        amount: 150,
        description: 'Parking at Ahmedabad Hub',
        date: daysAgo(1),
      },
      {
        vehicleId: vehicles[1].id,
        category: 'MAINTENANCE',
        amount: 18000,
        description: 'Linked engine workshop invoice',
        date: daysAgo(19),
      },
      {
        vehicleId: vehicles[6].id,
        category: 'FUEL',
        amount: 2050,
        description: 'Fuel top-up MINI-08',
        date: daysAgo(4),
      },
      {
        vehicleId: null,
        category: 'OTHER',
        amount: 5000,
        description: 'Depot office utilities — July',
        date: daysAgo(7),
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: createdUsers[0].id,
        title: 'Welcome to TransitOps',
        message: 'Gandhinagar Depot GJ4 is online. Fleet registry loaded.',
        type: 'SYSTEM',
        status: 'UNREAD',
      },
      {
        title: 'License Expiry Soon',
        message: "Ravi Joshi's license expires in 5 days. Renew before dispatch.",
        type: 'LICENSE_EXPIRY',
        status: 'UNREAD',
      },
      {
        title: 'Maintenance Open',
        message: 'MINI-03 moved In Shop for engine repair.',
        type: 'MAINTENANCE_DUE',
        status: 'UNREAD',
      },
      {
        title: 'Trip Dispatched',
        message: 'TRK-12 / Priya Shah dispatched Gandhinagar → Ahmedabad.',
        type: 'TRIP_DISPATCHED',
        status: 'UNREAD',
      },
    ],
  });

  console.log('\n========================================');
  console.log(' TransitOps seed complete');
  console.log(' Depot: Gandhinagar Depot GJ4');
  console.log(' Password (all users): TransitOps@2026');
  console.log('========================================\n');
  console.log('ADMIN');
  console.log('  raven.k@transitops.in');
  console.log('\nFLEET MANAGER');
  console.log('  fleet@transitops.in');
  console.log('\nDISPATCHER (Fleet Manager role)');
  console.log('  dispatch@transitops.in');
  console.log('\nSAFETY OFFICER');
  console.log('  safety@transitops.in');
  console.log('\nFINANCIAL ANALYST');
  console.log('  finance@transitops.in');
  console.log('\nDRIVERS');
  console.log('  alex.driver@transitops.in');
  console.log('  priya.driver@transitops.in');
  console.log('\n========================================\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

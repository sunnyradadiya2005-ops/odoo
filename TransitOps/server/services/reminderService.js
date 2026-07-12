import prisma from '../config/db.js';
import { sendLicenseExpiryReminder } from './emailService.js';

const MS_DAY = 24 * 60 * 60 * 1000;

/**
 * Finds licenses expiring within the next 7 days and sends reminders + notifications.
 */
export const runLicenseExpiryReminders = async () => {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * MS_DAY);

  const drivers = await prisma.driver.findMany({
    where: {
      licenseExpiry: {
        gte: now,
        lte: in7Days,
      },
    },
    include: {
      user: { select: { email: true, name: true } },
    },
  });

  const results = [];

  for (const driver of drivers) {
    const daysLeft = Math.ceil((new Date(driver.licenseExpiry) - now) / MS_DAY);
    const expiryDate = new Date(driver.licenseExpiry).toLocaleDateString('en-IN');

    await prisma.notification.create({
      data: {
        userId: driver.user?.id || null,
        title: 'License Expiry Soon',
        message: `${driver.name}'s license (${driver.licenseNumber}) expires in ${daysLeft} day(s) on ${expiryDate}.`,
        type: 'LICENSE_EXPIRY',
        meta: { driverId: driver.id, daysLeft },
      },
    });

    const safetyOfficers = await prisma.user.findMany({
      where: { role: { in: ['SAFETY_OFFICER', 'ADMIN'] }, isActive: true },
      select: { email: true },
    });

    const recipients = [
      ...(driver.user?.email ? [driver.user.email] : []),
      ...safetyOfficers.map((u) => u.email),
    ];

    const unique = [...new Set(recipients)];

    for (const to of unique) {
      const mail = await sendLicenseExpiryReminder({
        to,
        driverName: driver.name,
        licenseNumber: driver.licenseNumber,
        expiryDate,
        daysLeft,
      });
      results.push({ driverId: driver.id, to, ...mail });
    }
  }

  return { checked: drivers.length, emailsAttempted: results.length, results };
};

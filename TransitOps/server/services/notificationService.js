import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

export const listNotifications = async (user, query) => {
  const where = {};
  if (user.role !== 'ADMIN') {
    where.OR = [{ userId: user.id }, { userId: null }];
  }
  if (query.status) where.status = query.status;

  return prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: Number(query.limit) || 30,
  });
};

export const markRead = async (id, user) => {
  const note = await prisma.notification.findUnique({ where: { id } });
  if (!note) throw new AppError('Notification not found', 404);
  if (note.userId && note.userId !== user.id && user.role !== 'ADMIN') {
    throw new AppError('Forbidden', 403);
  }
  return prisma.notification.update({
    where: { id },
    data: { status: 'READ' },
  });
};

export const markAllRead = async (user) => {
  await prisma.notification.updateMany({
    where: {
      status: 'UNREAD',
      OR: [{ userId: user.id }, { userId: null }],
    },
    data: { status: 'READ' },
  });
};

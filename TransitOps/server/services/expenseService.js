import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

const include = {
  vehicle: { select: { id: true, registrationNumber: true, vehicleName: true } },
};

export const listExpenses = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'date';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  const where = {};

  if (query.category) where.category = query.category;
  if (query.vehicleId) where.vehicleId = query.vehicleId;
  if (query.search) {
    where.OR = [
      { description: { contains: query.search, mode: 'insensitive' } },
      { vehicle: { registrationNumber: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.expense.count({ where }),
    prisma.expense.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include,
    }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const getExpenseById = async (id) => {
  const expense = await prisma.expense.findUnique({ where: { id }, include });
  if (!expense) throw new AppError('Expense not found', 404);
  return expense;
};

export const createExpense = async (payload) => {
  if (payload.vehicleId) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
    if (!vehicle) throw new AppError('Vehicle not found', 404);
  }

  return prisma.expense.create({
    data: {
      vehicleId: payload.vehicleId || null,
      category: payload.category,
      amount: Number(payload.amount),
      description: payload.description.trim(),
      date: payload.date ? new Date(payload.date) : new Date(),
    },
    include,
  });
};

export const updateExpense = async (id, payload) => {
  const existing = await prisma.expense.findUnique({ where: { id } });
  if (!existing) throw new AppError('Expense not found', 404);

  if (payload.vehicleId) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
    if (!vehicle) throw new AppError('Vehicle not found', 404);
  }

  return prisma.expense.update({
    where: { id },
    data: {
      vehicleId: payload.vehicleId === null ? null : payload.vehicleId,
      category: payload.category,
      amount: payload.amount !== undefined ? Number(payload.amount) : undefined,
      description: payload.description !== undefined ? payload.description.trim() : undefined,
      date: payload.date ? new Date(payload.date) : undefined,
    },
    include,
  });
};

export const deleteExpense = async (id) => {
  const existing = await prisma.expense.findUnique({ where: { id } });
  if (!existing) throw new AppError('Expense not found', 404);
  await prisma.expense.delete({ where: { id } });
  return { id, deleted: true };
};

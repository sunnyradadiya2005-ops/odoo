import { Router } from 'express';
import authRoutes from './authRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import vehicleRoutes from './vehicleRoutes.js';
import driverRoutes from './driverRoutes.js';
import tripRoutes from './tripRoutes.js';
import maintenanceRoutes from './maintenanceRoutes.js';
import fuelRoutes from './fuelRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import reportRoutes from './reportRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import documentRoutes from './documentRoutes.js';
import userRoutes from './userRoutes.js';
import * as authController from '../controllers/authController.js';
import { loginValidator } from '../validators/authValidators.js';
import validateRequest from '../middlewares/validateRequest.js';

const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TransitOps API is running',
    version: '1.0.0',
    modules: [
      'auth',
      'users',
      'vehicles',
      'drivers',
      'trips',
      'maintenance',
      'fuel',
      'expenses',
      'reports',
      'dashboard',
      'notifications',
      'documents',
    ],
  });
});

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.post('/login', loginValidator, validateRequest, authController.login);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/drivers', driverRoutes);
router.use('/trips', tripRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/fuel', fuelRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/documents', documentRoutes);
router.use('/users', userRoutes);

export default router;

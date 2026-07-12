import { Router } from 'express';
import prisma from '../config/db.js';
import * as authController from '../controllers/authController.js';
import {
  loginValidator,
  registerValidator,
  refreshValidator,
  changePasswordValidator,
} from '../validators/authValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, authorize } from '../middlewares/auth.js';
import { ROLES } from '../utils/constants.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

const bootstrapOrAdmin = asyncHandler(async (req, res, next) => {
  const count = await prisma.user.count();

  if (count === 0) {
    return next();
  }

  return protect(req, res, (err) => {
    if (err) return next(err);
    return authorize(ROLES.ADMIN)(req, res, next);
  });
});

router.post('/register', registerValidator, validateRequest, bootstrapOrAdmin, authController.register);
router.post('/login', loginValidator, validateRequest, authController.login);
router.post('/refresh', refreshValidator, validateRequest, authController.refresh);
router.post('/logout', refreshValidator, validateRequest, authController.logout);

router.get('/me', protect, authController.me);
router.patch(
  '/change-password',
  protect,
  changePasswordValidator,
  validateRequest,
  authController.changePassword
);

export default router;

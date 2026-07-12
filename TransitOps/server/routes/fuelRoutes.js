import { Router } from 'express';
import * as fuelController from '../controllers/fuelController.js';
import {
  createFuelValidator,
  updateFuelValidator,
  fuelIdValidator,
  listFuelValidator,
} from '../validators/fuelValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();
router.use(protect, requirePermission('fuel'));

router.get('/', listFuelValidator, validateRequest, fuelController.list);
router.get('/:id', fuelIdValidator, validateRequest, fuelController.getById);
router.post('/', createFuelValidator, validateRequest, fuelController.create);
router.put('/:id', updateFuelValidator, validateRequest, fuelController.update);
router.patch('/:id', updateFuelValidator, validateRequest, fuelController.update);
router.delete('/:id', fuelIdValidator, validateRequest, fuelController.remove);

export default router;

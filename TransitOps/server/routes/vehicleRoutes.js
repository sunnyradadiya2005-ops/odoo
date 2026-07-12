import { Router } from 'express';
import * as vehicleController from '../controllers/vehicleController.js';
import {
  createVehicleValidator,
  updateVehicleValidator,
  vehicleIdValidator,
  listVehiclesValidator,
} from '../validators/vehicleValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(protect, requirePermission('vehicles'));

router.get('/options', vehicleController.options);
router.get('/', listVehiclesValidator, validateRequest, vehicleController.list);
router.get('/:id', vehicleIdValidator, validateRequest, vehicleController.getById);
router.post('/', createVehicleValidator, validateRequest, vehicleController.create);
router.put('/:id', updateVehicleValidator, validateRequest, vehicleController.update);
router.patch('/:id', updateVehicleValidator, validateRequest, vehicleController.update);
router.delete('/:id', vehicleIdValidator, validateRequest, vehicleController.remove);

export default router;

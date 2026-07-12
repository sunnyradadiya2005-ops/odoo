import { Router } from 'express';
import * as tripController from '../controllers/tripController.js';
import {
  createTripValidator,
  updateTripValidator,
  completeTripValidator,
  tripIdValidator,
  listTripsValidator,
} from '../validators/tripValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(protect, requirePermission('trips'));

router.get('/', listTripsValidator, validateRequest, tripController.list);
router.get('/:id', tripIdValidator, validateRequest, tripController.getById);
router.post('/', createTripValidator, validateRequest, tripController.create);
router.put('/:id', updateTripValidator, validateRequest, tripController.update);
router.patch('/:id', updateTripValidator, validateRequest, tripController.update);
router.post('/:id/dispatch', tripIdValidator, validateRequest, tripController.dispatch);
router.post('/:id/complete', completeTripValidator, validateRequest, tripController.complete);
router.post('/:id/cancel', tripIdValidator, validateRequest, tripController.cancel);
router.delete('/:id', tripIdValidator, validateRequest, tripController.remove);

export default router;

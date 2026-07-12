import { Router } from 'express';
import * as expenseController from '../controllers/expenseController.js';
import {
  createExpenseValidator,
  updateExpenseValidator,
  expenseIdValidator,
  listExpenseValidator,
} from '../validators/expenseValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();
router.use(protect, requirePermission('expenses'));

router.get('/', listExpenseValidator, validateRequest, expenseController.list);
router.get('/:id', expenseIdValidator, validateRequest, expenseController.getById);
router.post('/', createExpenseValidator, validateRequest, expenseController.create);
router.put('/:id', updateExpenseValidator, validateRequest, expenseController.update);
router.patch('/:id', updateExpenseValidator, validateRequest, expenseController.update);
router.delete('/:id', expenseIdValidator, validateRequest, expenseController.remove);

export default router;

import { Router } from 'express';
import { EstimationController } from '../controllers/estimation.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { estimationRequestSchema, bulkEstimationSchema } from '../validators/estimation.validator.js';

const router = Router();
const controller = new EstimationController();

router.use(protect);

router.post('/estimate', validate(estimationRequestSchema), controller.estimate);
router.post('/bulk', validate(bulkEstimationSchema), controller.bulkEstimate);

export default router;

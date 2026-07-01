import { Router } from 'express';
import { VelocityController } from '../controllers/velocity.controller.js';
import { protect } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });
const controller = new VelocityController();

router.use(protect);

router.get('/predict', controller.getPrediction);
router.get('/history', controller.getHistory);

export default router;

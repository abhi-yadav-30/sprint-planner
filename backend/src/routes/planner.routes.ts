import { Router } from 'express';
import { PlannerController } from '../controllers/planner.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { sprintPlanRequestSchema, planComparisonSchema } from '../validators/planner.validator.js';

const router = Router({ mergeParams: true });
const controller = new PlannerController();

router.use(protect);

router.post('/generate', validate(sprintPlanRequestSchema), controller.generate);
router.post('/compare', validate(planComparisonSchema), controller.compare);

export default router;

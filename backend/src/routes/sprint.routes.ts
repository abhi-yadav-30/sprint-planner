import { Router } from 'express';
import { SprintController } from '../controllers/sprint.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createSprintSchema, updateSprintSchema } from '../validators/sprint.validator.js';

const router = Router({ mergeParams: true });
const controller = new SprintController();

router.use(protect);

router.get('/', controller.getByProjectId);
router.get('/:id', controller.getById);
router.post('/', validate(createSprintSchema), controller.create);
router.put('/:id', validate(updateSprintSchema), controller.update);
router.put('/:id/start', controller.start);
router.patch('/:id/start', controller.start);
router.put('/:id/complete', controller.complete);
router.patch('/:id/complete', controller.complete);

export default router;

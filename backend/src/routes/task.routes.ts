import { Router } from 'express';
import { TaskController } from '../controllers/task.controller.js';
import { EstimationController } from '../controllers/estimation.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createTaskSchema, updateTaskSchema, reorderTasksSchema } from '../validators/task.validator.js';

const router = Router({ mergeParams: true });
const controller = new TaskController();
const estimationController = new EstimationController();

router.use(protect);

router.get('/project/:projectId', controller.getByProjectId);
router.get('/', controller.getByProjectId);
router.post('/bulk-estimate', estimationController.bulkEstimate);
router.post('/:id/estimate', estimationController.estimate);
router.get('/:id', controller.getById);
router.post('/', validate(createTaskSchema), controller.create);
router.put('/:id', validate(updateTaskSchema), controller.update);
router.patch('/:id', validate(updateTaskSchema), controller.update);
router.delete('/:id', controller.delete);
router.patch('/reorder', validate(reorderTasksSchema), controller.reorder);

export default router;

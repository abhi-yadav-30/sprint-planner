import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createProjectSchema, updateProjectSchema } from '../validators/project.validator.js';

// Sub-routers
import sprintRouter from './sprint.routes.js';
import taskRouter from './task.routes.js';
import backlogRouter from './backlog.routes.js';
import plannerRouter from './planner.routes.js';
import velocityRouter from './velocity.routes.js';
import analyticsRouter from './analytics.routes.js';

const router = Router();
const controller = new ProjectController();

router.use(protect);

// Nested sub-router delegations
router.use('/:projectId/sprints', sprintRouter);
router.use('/:projectId/tasks', taskRouter);
router.use('/:projectId/backlog', backlogRouter);
router.use('/:projectId/planner', plannerRouter);
router.use('/:projectId/velocity', velocityRouter);
router.use('/:projectId/analytics', analyticsRouter);

router.post('/:projectId/team/members', controller.addTeamMember);

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(createProjectSchema), controller.create);
router.put('/:id', validate(updateProjectSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;

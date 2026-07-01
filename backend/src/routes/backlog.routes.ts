import { Router } from 'express';
import { BacklogController } from '../controllers/backlog.controller.js';
import { protect } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });
const controller = new BacklogController();

router.use(protect);

router.post('/prioritize', controller.prioritize);

export default router;

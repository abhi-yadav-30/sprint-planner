import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller.js';
import { protect } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });
const controller = new AnalyticsController();

router.use(protect);

router.get('/overview', controller.getOverview);
router.get('/velocity-trend', controller.getVelocityTrend);
router.get('/completion', controller.getCompletion);
router.get('/estimation-accuracy', controller.getEstimationAccuracy);
router.get('/productivity', controller.getProductivity);
router.get('/priority-distribution', controller.getPriorityDistribution);
router.get('/sprints/:sprintId/report', controller.getSprintReport);
router.get('/sprints/reports', controller.getSprintReports);

export default router;

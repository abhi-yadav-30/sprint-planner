import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import authRouter from './routes/auth.routes.js';
import projectRouter from './routes/project.routes.js';
import sprintRouter from './routes/sprint.routes.js';
import taskRouter from './routes/task.routes.js';
import estimationRouter from './routes/estimation.routes.js';
import velocityRouter from './routes/velocity.routes.js';
import backlogRouter from './routes/backlog.routes.js';
import plannerRouter from './routes/planner.routes.js';
import analyticsRouter from './routes/analytics.routes.js';

import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Standard middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(compression());
app.use(cookieParser());
app.use(express.json());

// API route registrations
app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);
app.use('/api/sprints', sprintRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/estimation', estimationRouter);
app.use('/api/velocity', velocityRouter);
app.use('/api/backlog', backlogRouter);
app.use('/api/planner', plannerRouter);
app.use('/api/analytics', analyticsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Cannot ${req.method} ${req.path}` });
});

// Error handling middleware
app.use(errorHandler);

export default app;

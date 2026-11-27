import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import simulationRoutes from './routes/simulationRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import savingsGoalRoutes from './routes/savingsGoalRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import scenarioRoutes from './routes/scenarioRoutes.js';
import classroomRoutes from './routes/classroomRoutes.js';
import teacherScenarioRoutes from './routes/teacherScenarioRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    project: 'ASR_FinGamiiedSimulator',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/simulations', simulationRoutes);
app.use('/api/v1/portfolios', portfolioRoutes);
app.use('/api/v1/savings-goals', savingsGoalRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/scenarios', scenarioRoutes);
app.use('/api/v1/classrooms', classroomRoutes);
app.use('/api/v1/teacher/scenarios', teacherScenarioRoutes);
app.use('/api/v1/leaderboards', leaderboardRoutes);
app.use('/api/v1/achievements', achievementRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/admin', adminRoutes);

// Handle 404 for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.originalUrl} not found on this server.`,
  });
});

// Centralized error handler
app.use(errorHandler);

export default app;

import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Student Result Management System API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '2.0.0',
  });
});

router.get('/db', async (_req: Request, res: Response) => {
  const state = mongoose.connection.readyState;
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  res.json({
    success: state === 1,
    message: state === 1 ? 'Database connected' : 'Database disconnected',
    state: states[state] || 'unknown',
    host: mongoose.connection.host,
    name: mongoose.connection.name,
  });
});

export default router;
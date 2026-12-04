import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { runMigrations } from './db/migrate.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import startupRoutes from './routes/startupRoutes.js';
import investorRoutes from './routes/investorRoutes.js';
import crmRoutes from './routes/crmRoutes.js';
import pitchRoutes from './routes/pitchRoutes.js';
import dataroomRoutes from './routes/dataroomRoutes.js';
import copilotRoutes from './routes/copilotRoutes.js';
import marketplaceRoutes from './routes/marketplaceRoutes.js';
import graphSimulationRoutes from './routes/graphSimulationRoutes.js';
import agentRoutes from './routes/agentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../../dist');

export const createApp = () => {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({
        status: 'ok',
        service: 'fundora-api',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        status: 'degraded',
        service: 'fundora-api',
        database: 'disconnected',
        error: err.message,
      });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/startups', startupRoutes);
  app.use('/api/investors', investorRoutes);
  app.use('/api/crm', crmRoutes);
  app.use('/api/pitch', pitchRoutes);
  app.use('/api/dataroom', dataroomRoutes);
  app.use('/api/copilot', copilotRoutes);
  app.use('/api/marketplace', marketplaceRoutes);
  app.use('/api', graphSimulationRoutes);
  app.use('/api/agents', agentRoutes);

  if (env.nodeEnv === 'production') {
    app.use(express.static(distDir));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  await runMigrations();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Fundora API] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((err) => {
    console.error('[Fundora API Startup Error]', err);
    process.exit(1);
  });
}

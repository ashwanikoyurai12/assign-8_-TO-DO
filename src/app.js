
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';

import taskRoutes from './modules/tasks/task.routes.js';
import authRoutes from './modules/auth/auth.routes.js';

import { notFound } from './shared/middleware/not-found.js';
import { errorHandler } from './shared/middleware/error-handler.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(__dirname, '../public');

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(publicDirectory));

app.get('/', (_req, res) => res.sendFile(path.join(publicDirectory, 'index.html')));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'TaskNest API' });
});

app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

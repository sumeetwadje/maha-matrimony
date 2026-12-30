import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';

import { env } from './config/env.js';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error-handler.js';
import { apiRouter } from './routes/index.js';

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

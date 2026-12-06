
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { createListingRoutes } from '../listings/listing.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

type HttpErrorLike = {
  status?: number;
  statusCode?: number;
  code?: string;
  message?: string;
};

const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no validos', issues: error.issues });
    return;
  }

  const err = (error ?? {}) as HttpErrorLike;

  if (err.code === '23505') {
    res.status(409).json({ error: 'El registro ya existe o infringe una restriccion unica' });
    return;
  }

  if (err.code === '22P02' || err.code === '23503' || err.code === '23514') {
    res.status(400).json({ error: 'Datos invalidos o referencia inexistente' });
    return;
  }

  const status = err.status ?? err.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({ error: err.message || 'Solicitud no valida' });
    return;
  }

  logger.error(`Error no controlado en ${req.method} ${req.originalUrl}`, error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({ pool }: { pool: Pool }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  app.use('/api/listings', createListingRoutes(pool));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
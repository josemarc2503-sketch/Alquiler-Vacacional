import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Pool } from '../shared/db.ts';
import { createListingSchema, updateListingSchema } from './listing.model.ts';
import { createListingRepository } from './listing.repository.ts';

function parseId(rawId: string | string[] | undefined): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('ID de alojamiento no valido') as Error & { status: number };
    err.status = 400;
    throw err;
  }
  return id;
}
export function createListingRoutes(pool: Pool) {
  const router = Router();
  const repo = createListingRepository(pool);

  router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const listings = await repo.findAll();
      res.json(listings);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      const listing = await repo.findById(id);
      if (!listing) {
        res.status(404).json({ error: 'Alojamiento no encontrado' });
        return;
      }
      res.json(listing);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = createListingSchema.parse(req.body);
      const created = await repo.create(parsed);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  const handleUpdate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      const parsed = updateListingSchema.parse(req.body);
      const updated = await repo.update(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Alojamiento no encontrado' });
        return;
      }
      res.json(updated);
    } catch (error) {
      next(error);
    }
  };

  router.patch('/:id', handleUpdate);
  router.put('/:id', handleUpdate);

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      const deleted = await repo.remove(id);
      if (!deleted) {
        res.status(404).json({ error: 'Alojamiento no encontrado' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
import { z } from 'zod';

export interface Review {
  id: number;
  alojamiento_id: number;
  usuario_id: number;
  calificacion: number;
  comentario: string;
  creado_en: string;
}

export const createReviewSchema = z.object({
  alojamiento_id: z.number().int().positive(),
  usuario_id: z.number().int().positive(),
  calificacion: z.number().int().min(1).max(5),
  comentario: z.string().trim().min(3, 'El comentario debe tener al menos 3 caracteres').max(1000),
});

export const updateReviewSchema = createReviewSchema
  .pick({ calificacion: true, comentario: true })
  .partial();

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

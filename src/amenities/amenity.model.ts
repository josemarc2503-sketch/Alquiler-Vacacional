import { z } from 'zod';

export interface Amenity {
  id: number;
  nombre: string;
  icono: string;
}

export interface ListingAmenity {
  alojamiento_id: number;
  comodidad_id: number;
}

export const createAmenitySchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(60),
  icono: z.string().trim().min(1).max(50).default('check'),
});

export const assignAmenitySchema = z.object({
  alojamiento_id: z.number().int().positive(),
  comodidad_id: z.number().int().positive(),
});

export type CreateAmenityInput = z.infer<typeof createAmenitySchema>;
export type AssignAmenityInput = z.infer<typeof assignAmenitySchema>;

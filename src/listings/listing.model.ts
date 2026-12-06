import { z } from 'zod';

export const LISTING_CATEGORIES = [
  'Playa',
  'Cabanas',
  'Ciudad',
  'Lujo',
  'Montana',
  'Campo',
] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export interface Listing {
  id: number;
  anfitrion_id: number;
  titulo: string;
  categoria: ListingCategory;
  ubicacion: string;
  precio_noche: number;
  max_huespedes: number;
  latitud: number;
  longitud: number;
  creado_en: string;
}

export const createListingSchema = z.object({
  anfitrion_id: z.number().int().positive(),
  titulo: z.string().trim().min(3, 'El titulo debe tener al menos 3 caracteres').max(150),
  categoria: z.enum(LISTING_CATEGORIES),
  ubicacion: z.string().trim().min(2, 'La ubicacion debe tener al menos 2 caracteres').max(120),
  precio_noche: z.number().positive('El precio por noche debe ser mayor a 0'),
  max_huespedes: z.number().int().min(1).max(30).default(2),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
});

export const updateListingSchema = createListingSchema.omit({ anfitrion_id: true }).partial();

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;

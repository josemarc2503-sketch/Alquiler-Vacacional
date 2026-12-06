import { z } from 'zod';

export const BOOKING_STATUSES = ['pendiente', 'confirmada', 'cancelada'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface Booking {
  id: number;
  alojamiento_id: number;
  huesped_id: number;
  fecha_inicio: string;
  fecha_fin: string;
  total_estimado: number;
  estado: BookingStatus;
  creado_en: string;
}

const isoDateRegex = /\d{4}-\d{2}-\d{2}$/;

export const createBookingSchema = z
  .object({
    alojamiento_id: z.number().int().positive(),
    huesped_id: z.number().int().positive(),
    fecha_inicio: z.string().regex(isoDateRegex, 'La fecha de inicio debe tener formato YYYY-MM-DD'),
    fecha_fin: z.string().regex(isoDateRegex, 'La fecha de fin debe tener formato YYYY-MM-DD'),
    total_estimado: z.number().positive('El total estimado debe ser mayor a 0'),
    estado: z.enum(BOOKING_STATUSES).default('confirmada'),
  })
  .refine((data) => data.fecha_fin > data.fecha_inicio, {
    message: 'La fecha de fin debe ser posterior a la fecha de inicio',
    path: ['fecha_fin'],
  });

export const updateBookingStatusSchema = z.object({
  estado: z.enum(BOOKING_STATUSES),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

import { z } from 'zod';

export const USER_ROLES = ['huesped', 'anfitrion', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id: number;
  nombre: string;
  correo: string;
  rol: UserRole;
  creado_en: string;
}

export const createUserSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  correo: z.email('El correo electronico no es valido').max(255),
  rol: z.enum(USER_ROLES).default('huesped'),
});

export const updateUserSchema = createUserSchema.partial();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

import { z } from 'zod';

/**
 * Schema que mapeia a resposta da API (snake_case)
 * Este schema representa exatamente como os dados vêm da API
 */
export const userApiSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().min(1),
  email_address: z.string().email(),
  phone_number: z.string().optional().nullable(),
  avatar_url: z.string().url().optional().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  is_active: z.boolean().default(true),
});

/**
 * Schema transformado para uso interno (camelCase)
 * Converte automaticamente snake_case para camelCase
 */
export const userSchema = userApiSchema.transform((data) => ({
  id: data.id,
  fullName: data.full_name,
  emailAddress: data.email_address,
  phoneNumber: data.phone_number,
  avatarUrl: data.avatar_url,
  createdAt: data.created_at,
  updatedAt: data.updated_at,
  isActive: data.is_active,
}));

/**
 * Schema para criação de usuário (dados enviados para API)
 */
export const createUserSchema = z.object({
  fullName: z.string().min(1, 'Nome completo é obrigatório'),
  emailAddress: z.string().email('Email inválido'),
  phoneNumber: z.string().optional(),
});

/**
 * Schema para atualização de usuário
 */
export const updateUserSchema = z.object({
  fullName: z.string().min(1).optional(),
  emailAddress: z.string().email().optional(),
  phoneNumber: z.string().optional(),
});

/**
 * Tipos TypeScript derivados dos schemas
 */
export type UserApi = z.infer<typeof userApiSchema>;
export type User = z.infer<typeof userSchema>;
export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;

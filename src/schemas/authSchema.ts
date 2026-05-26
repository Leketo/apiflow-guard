import { z } from 'zod';

export const authLoginResponseSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1)
});

export const authenticatedUserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  image: z.string().url().optional()
});

export type AuthLoginResponse = z.infer<typeof authLoginResponseSchema>;
export type AuthenticatedUserResponse = z.infer<typeof authenticatedUserSchema>;

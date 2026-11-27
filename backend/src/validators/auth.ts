import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().trim().min(2).max(40),
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(8).max(72),
  confirmPassword: z.string()
}).refine(v => v.password === v.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(1).max(72)
});

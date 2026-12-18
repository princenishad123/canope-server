import { z } from 'zod';

export const signupSchema = z.object({
  name: z.string('name is required').min(2, 'Name must be at least 2 characters'),
  email: z.string('email is required').email('Please enter a valid email'),
  password: z.string('password is required').min(8, 'Password must be at least 8 characters'),
});

export type SignupPayload = z.infer<typeof signupSchema>;

import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:4200'),
  JWT_SECRET: z.string().min(32),
  ADMIN_MOBILE: z.string().regex(/^([6-9]\d{9})$/),
  ADMIN_PASSWORD: z.string().min(6),
  ADMIN_EMAIL: z.string().email(),
  DEMO_MEMBER_MOBILE: z.string().regex(/^([6-9]\d{9})$/),
  DEMO_MEMBER_PASSWORD: z.string().min(6),
});

export const env = envSchema.parse(process.env);

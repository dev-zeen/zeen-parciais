import { z } from 'zod';

const envSchema = z.object({
  EXPO_PUBLIC_FANTASY_API_URL: z.string().url(),
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: z.string().optional(),
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: z.string().optional(),
});

const parsed = envSchema.safeParse({
  EXPO_PUBLIC_FANTASY_API_URL: process.env.EXPO_PUBLIC_FANTASY_API_URL,
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
});

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => i.path[0]).join(', ');
  throw new Error(`[env] Variáveis de ambiente inválidas ou ausentes: ${missing}`);
}

export const env = parsed.data;

import { z } from 'zod';

/**
 * Expo inlines `EXPO_PUBLIC_*` variables at bundle time and only when they are
 * referenced statically. Read each variable with an explicit `process.env.NAME`
 * expression — dynamic access (e.g. `process.env[key]`) is not inlined.
 */
const rawEnv = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
  appEnv: process.env.EXPO_PUBLIC_APP_ENV,
};

const appEnvSchema = z.enum(['development', 'preview', 'production']);

const envSchema = z
  .object({
    apiBaseUrl: z
      .url({
        protocol: /^https?$/,
        error: 'must be an absolute http(s) URL',
      })
      // Trailing slashes would produce `//api/...` paths once joined.
      .transform((value) => value.replace(/\/+$/, '')),
    appEnv: appEnvSchema,
  })
  .superRefine((value, ctx) => {
    if (value.appEnv !== 'production') {
      return;
    }

    if (!value.apiBaseUrl.startsWith('https://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['apiBaseUrl'],
        message: 'production builds must use https',
      });
    }
  });

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');

  throw new Error(
    `Invalid app environment configuration:\n${details}\n` +
      'Copy .env.example to .env and set the required values.',
  );
}

export type AppEnv = z.infer<typeof appEnvSchema>;

console.log('[env-debug] resolved apiBaseUrl =', parsed.data.apiBaseUrl);

export const env = Object.freeze({
  apiBaseUrl: parsed.data.apiBaseUrl,
  appEnv: parsed.data.appEnv,
  isDevelopment: parsed.data.appEnv === 'development',
  isProduction: parsed.data.appEnv === 'production',
});

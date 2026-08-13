import 'dotenv/config';

/**
 * Fail at boot with a readable message rather than at the first request with a
 * confusing one. A missing JWT_SECRET in production is a silent security hole
 * if it falls back to a default, so there is no default.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. See .env.example.`,
    );
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  get isProduction() {
    return this.nodeEnv === 'production';
  },

  // Render injects PORT. Never hardcode it in production — a service that
  // listens on the wrong port starts, fails every health check, and is killed.
  port: Number(process.env.PORT ?? 4100),

  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),

  // Seed script only.
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
};

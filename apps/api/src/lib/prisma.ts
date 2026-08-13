import { PrismaClient } from '@prisma/client';

/**
 * Single client for the process. tsx watch reloads the module on every save,
 * so without the global cache dev would leak a connection pool per reload and
 * exhaust Neon's connection limit within a few minutes.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

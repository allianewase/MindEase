import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { ErrorCode } from '@mindease/shared';
import { env } from './lib/env.js';
import { fail } from './lib/errors.js';
import { authRouter } from './routes/auth.js';

const app = express();

// Render and Vercel sit in front of this. Without it, express-rate-limit sees
// every request as coming from the proxy and rate-limits all users as one.
app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());

/**
 * No database call, deliberately. Render pings this to decide the service is
 * alive; if it touched a sleeping Neon database, a slow first read would look
 * like a dead service and Render would kill it.
 */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'mindease-api' });
});

app.use('/api/auth', authRouter);

app.use('/api', (_req, res) => fail(res, ErrorCode.NOT_FOUND, 'Not found.'));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[api] unhandled', err);
  if (res.headersSent) return;
  fail(res, ErrorCode.SERVER_ERROR, 'Something went wrong on our side.');
});

app.listen(env.port, () => {
  console.log(`[api] listening on :${env.port} (${env.nodeEnv})`);
});

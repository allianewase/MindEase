import type { Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from './env.js';

export const COOKIE_NAME = 'mindease_session';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export interface TokenPayload {
  sub: string;
}

/**
 * The token carries only the user id. Role is deliberately NOT trusted from the
 * token — it is re-read from the database on every request, so a role change or
 * a deleted account takes effect immediately rather than in up to seven days.
 */
export function issueSession(res: Response, userId: string) {
  const token = jwt.sign({ sub: userId } satisfies TokenPayload, env.jwtSecret, {
    expiresIn: '7d',
  });

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // not readable by JavaScript, so an XSS bug cannot steal it
    secure: env.isProduction,
    sameSite: 'lax', // first-party, thanks to the Vercel rewrite — see ticket 02
    maxAge: SEVEN_DAYS_MS,
    path: '/',
  });
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  });
}

export function verifySession(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, env.jwtSecret) as TokenPayload;
  } catch {
    return null;
  }
}

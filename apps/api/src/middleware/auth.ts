import type { NextFunction, Request, Response } from 'express';
import { ErrorCode, type Role } from '@mindease/shared';
import { prisma } from '../lib/prisma.js';
import { fail } from '../lib/errors.js';
import { COOKIE_NAME, verifySession } from '../lib/session.js';

export interface AuthedUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  mustChangePassword: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthedUser;
    }
  }
}

/**
 * Layer one of two. This proves who the caller is; it does NOT prove they may
 * see a given row. Every handler still scopes its query by req.user.id — no
 * endpoint returns a row because the caller supplied its id.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return fail(res, ErrorCode.UNAUTHENTICATED, 'Please sign in.');
  }

  const payload = verifySession(token);
  if (!payload) {
    return fail(res, ErrorCode.UNAUTHENTICATED, 'Your session has expired.');
  }

  // Re-read from the database rather than trusting the token's claims.
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      mustChangePassword: true,
    },
  });

  if (!user) {
    return fail(res, ErrorCode.UNAUTHENTICATED, 'Your session has expired.');
  }

  req.user = user as AuthedUser;
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, ErrorCode.FORBIDDEN, 'You do not have access to this.');
    }
    next();
  };
}

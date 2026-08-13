import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  ErrorCode,
  STUDENT_EMAIL_DOMAINS,
  type PublicUser,
} from '@mindease/shared';
import { prisma } from '../lib/prisma.js';
import { fail } from '../lib/errors.js';
import { clearSession, issueSession } from '../lib/session.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const BCRYPT_ROUNDS = 12;

/**
 * NIST 800-63B: length beats composition rules. Mandatory symbols and digits
 * push people toward Password1! and are theatre.
 */
const password = z.string().min(12, 'Use at least 12 characters — a phrase works well.');

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().toLowerCase().email('That does not look like an email address.'),
  password,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('That does not look like an email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}

function toPublicUser(u: {
  id: string;
  email: string;
  fullName: string;
  role: string;
  mustChangePassword: boolean;
}): PublicUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role as PublicUser['role'],
    mustChangePassword: u.mustChangePassword,
  };
}

/**
 * Students self-register; counselors and admins are created by an admin.
 * Self-service counselor signup would let anyone claim clinical authority over
 * distressed students, which is the most serious hole this app could have.
 */
function isStudentEmail(email: string): boolean {
  const domain = email.split('@')[1];
  return !!domain && STUDENT_EMAIL_DOMAINS.includes(domain as never);
}

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: fieldErrors(parsed.error),
    });
  }

  const { fullName, email, password: plain } = parsed.data;

  if (!isStudentEmail(email)) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: {
        email: `Use your ALU student email — it ends in @${STUDENT_EMAIL_DOMAINS[0]}.`,
      },
    });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: { email: 'There is already an account with this email. Try signing in.' },
    });
  }

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash: await bcrypt.hash(plain, BCRYPT_ROUNDS),
      role: 'STUDENT',
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      mustChangePassword: true,
    },
  });

  issueSession(res, user.id);
  return res.status(201).json(toPublicUser(user));
});

/**
 * Students reuse passwords, and an account here exposes someone's counselling
 * history. Roughly twenty minutes of work for a real reduction in risk.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    fail(
      res,
      ErrorCode.RATE_LIMITED,
      'Too many sign-in attempts. Please wait 15 minutes and try again.',
    ),
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: fieldErrors(parsed.error),
    });
  }

  const { email, password: plain } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Same message and roughly the same work either way, so the response does not
  // reveal whether an account exists.
  const hash = user?.passwordHash ?? '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
  const ok = await bcrypt.compare(plain, hash);

  if (!user || !ok) {
    return fail(res, ErrorCode.UNAUTHENTICATED, 'That email or password is not right.');
  }

  issueSession(res, user.id);
  return res.json(toPublicUser(user));
});

authRouter.post('/logout', (_req, res) => {
  clearSession(res);
  return res.status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => {
  return res.json(req.user);
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Please enter your current password.'),
  newPassword: password,
});

authRouter.post('/change-password', requireAuth, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: fieldErrors(parsed.error),
    });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return fail(res, ErrorCode.UNAUTHENTICATED, 'Your session has expired.');

  // Required even when mustChangePassword is set — otherwise anyone with a
  // borrowed session could lock the real owner out.
  const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!ok) {
    return fail(res, ErrorCode.VALIDATION_ERROR, 'Please check the form.', {
      fields: { currentPassword: 'That password is not right.' },
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(parsed.data.newPassword, BCRYPT_ROUNDS),
      mustChangePassword: false,
    },
  });

  return res.status(204).end();
});

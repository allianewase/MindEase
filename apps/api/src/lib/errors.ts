import type { Response } from 'express';
import { ErrorCode } from '@mindease/shared';

const STATUS: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SLOT_TAKEN: 409,
  BOOKING_LIMIT_REACHED: 409,
  RATE_LIMITED: 429,
  SERVER_ERROR: 500,
};

interface ExtraFields {
  fields?: Record<string, string>;
  alternatives?: unknown[];
  nextAvailableAfter?: string;
}

/** One envelope, decided once. See ticket 08. */
export function fail(
  res: Response,
  code: ErrorCode,
  message: string,
  extra: ExtraFields = {},
) {
  return res.status(STATUS[code]).json({ error: { code, message, ...extra } });
}

/**
 * A caller asking for a row that exists but is not theirs gets 404, not 403.
 * A 403 confirms the row exists, which on a health record is itself a leak.
 */
export function notFound(res: Response, message = 'Not found.') {
  return fail(res, ErrorCode.NOT_FOUND, message);
}

export class HttpError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly extra: ExtraFields = {},
  ) {
    super(message);
  }
}

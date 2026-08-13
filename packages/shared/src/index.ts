/**
 * Shared vocabulary between the API and the web app.
 *
 * This package exists for one reason: in a booking app the status enums are
 * what drift, and a client that disagrees with the server about BookingStatus
 * renders a cancelled session as confirmed. See wayfinder ticket 06.
 *
 * Domain terms are defined in CONTEXT.md. Keep the two in step.
 */

export const Role = {
  STUDENT: 'STUDENT',
  COUNSELOR: 'COUNSELOR',
  ADMIN: 'ADMIN',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const SlotStatus = {
  OPEN: 'OPEN',
  BOOKED: 'BOOKED',
} as const;
export type SlotStatus = (typeof SlotStatus)[keyof typeof SlotStatus];

export const BookingStatus = {
  BOOKED: 'BOOKED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const SessionMode = {
  IN_PERSON: 'IN_PERSON',
  VIDEO: 'VIDEO',
  PHONE: 'PHONE',
} as const;
export type SessionMode = (typeof SessionMode)[keyof typeof SessionMode];

/**
 * Fixed list, never free text (wayfinder G10). A leaked database should expose
 * "student X discussed anxiety", not a paragraph in their own words.
 */
export const Topic = {
  ACADEMIC_STRESS: 'ACADEMIC_STRESS',
  ANXIETY: 'ANXIETY',
  LOW_MOOD: 'LOW_MOOD',
  RELATIONSHIPS: 'RELATIONSHIPS',
  FINANCIAL: 'FINANCIAL',
  ADJUSTING_TO_UNIVERSITY: 'ADJUSTING_TO_UNIVERSITY',
  OTHER: 'OTHER',
} as const;
export type Topic = (typeof Topic)[keyof typeof Topic];

/** Student-facing wording. OTHER is deliberately kept — see ticket 01, Q7. */
export const TOPIC_LABELS: Record<Topic, string> = {
  ACADEMIC_STRESS: 'Academic stress',
  ANXIETY: 'Anxiety',
  LOW_MOOD: 'Low mood',
  RELATIONSHIPS: 'Relationships',
  FINANCIAL: 'Money worries',
  ADJUSTING_TO_UNIVERSITY: 'Adjusting to university',
  OTHER: 'Something else',
};

export const MODE_LABELS: Record<SessionMode, string> = {
  IN_PERSON: 'In person',
  VIDEO: 'Video call',
  PHONE: 'Phone call',
};

/** Every session is 45 minutes (ticket 01, Q2). Change here if that ever varies. */
export const SESSION_MINUTES = 45;

/** Maximum upcoming bookings one student may hold (ticket 01, Q6). */
export const MAX_UPCOMING_BOOKINGS = 2;

/** Students self-register; anything else is created by an admin (G8). */
export const STUDENT_EMAIL_DOMAINS = ['alustudent.com'] as const;

/** All times are stored as UTC instants and displayed in Kigali time (ticket 01, Q4). */
export const DISPLAY_TIMEZONE = 'Africa/Kigali';

// ---------------------------------------------------------------------------
// Wire types
// ---------------------------------------------------------------------------

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface PublicCounselor {
  id: string;
  fullName: string;
  bio: string;
  photoUrl: string | null;
  specialisms: string[];
  defaultMode: SessionMode;
}

export interface PublicSlot {
  id: string;
  startsAt: string; // ISO 8601 UTC, always with Z
  status: SlotStatus;
}

export interface PublicBooking {
  id: string;
  startsAt: string;
  status: BookingStatus;
  topic: Topic;
  isUrgent: boolean;
  mode: SessionMode;
  locationOrLink: string | null;
  counselor: { id: string; fullName: string };
  /** Null once the student has deleted their account (ticket 05). */
  student: { id: string; fullName: string } | null;
}

// ---------------------------------------------------------------------------
// Errors — one envelope, decided once (ticket 08)
// ---------------------------------------------------------------------------

export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  SLOT_TAKEN: 'SLOT_TAKEN',
  BOOKING_LIMIT_REACHED: 'BOOKING_LIMIT_REACHED',
  RATE_LIMITED: 'RATE_LIMITED',
  SERVER_ERROR: 'SERVER_ERROR',
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    /** Field-level messages so the UI can attach them to inputs. */
    fields?: Record<string, string>;
    /** SLOT_TAKEN ships the next three open slots with the 409 (ticket 08). */
    alternatives?: PublicSlot[];
    /** BOOKING_LIMIT_REACHED says when, not just no. */
    nextAvailableAfter?: string;
  };
}

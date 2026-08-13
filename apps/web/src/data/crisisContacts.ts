/**
 * Crisis contacts.
 *
 * Sourced by wayfinder ticket 04 and NOT YET VERIFIED BY TELEPHONE — ticket 11
 * exists to dial every one of these. Rules that must survive future edits:
 *
 *  1. A contact goes on this list only once someone has heard it answer.
 *     A dead number converts a decision to reach out into a dead line, which is
 *     worse than showing nothing.
 *  2. Hours are not decoration. They drive the ordering, because a student who
 *     calls a 9-to-6 line at 3am and gets silence is worse off than one who was
 *     told to call 114 instead.
 *  3. Update LAST_VERIFIED whenever you re-check. Invisible staleness on a
 *     crisis page is the failure this file exists to prevent.
 *
 * DELIBERATELY ABSENT: 8015, Rwanda's dedicated suicide prevention helpline.
 * It would be the most prominent entry here if it answers, but ticket 04 could
 * only confirm it through press coverage from around 2021 and no current
 * government source. It goes in the day ticket 11 hears a human voice.
 */

export const LAST_VERIFIED = '13 August 2026';

/** Rwanda has no daylight saving, so Kigali is a constant UTC+2. */
export const CRISIS_TIMEZONE = 'Africa/Kigali';

export interface OpeningHours {
  /** 0 = Sunday, matching Date.getDay(). */
  days: number[];
  fromHour: number;
  toHour: number;
  label: string;
}

export interface CrisisContact {
  id: string;
  /** Shown large. A phone number, or a short phrase for non-phone contacts. */
  display: string;
  name: string;
  description: string;
  href: string;
  /** null means available at all times. */
  hours: OpeningHours | null;
}

export const CRISIS_CONTACTS: CrisisContact[] = [
  {
    id: 'ambulance',
    display: '912',
    name: 'Ambulance',
    description: 'Rwanda emergency medical services',
    href: 'tel:912',
    hours: null,
  },
  {
    id: 'health-line',
    display: '114',
    name: 'Health line',
    description: 'Rwanda Biomedical Centre — including mental health crises',
    href: 'tel:114',
    hours: null,
  },
  {
    id: 'seven-cups',
    display: 'Chat',
    name: '7 Cups',
    description: 'Free, anonymous text chat with a trained listener. No phone call.',
    href: 'https://www.7cups.com/',
    hours: null,
  },
  {
    id: 'police',
    display: '112',
    name: 'Police',
    description: 'All emergencies',
    href: 'tel:112',
    hours: null,
  },
  {
    id: 'ndera',
    display: '2575',
    name: 'CARAES Ndera',
    description: 'National neuropsychiatric hospital, Gasabo — toll free',
    href: 'tel:2575',
    hours: null,
  },
  {
    id: 'mindsky',
    display: '0788 304 782',
    name: 'MindSky Rwanda',
    description: 'Youth mental health and suicide prevention',
    href: 'tel:+250788304782',
    hours: {
      days: [1, 2, 3, 4, 5, 6],
      fromHour: 9,
      toHour: 18,
      label: 'Mon–Sat 9am–6pm',
    },
  },
];

/** Hour and weekday in Kigali, regardless of where the device thinks it is. */
export function kigaliNow(now = new Date()): { hour: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: CRISIS_TIMEZONE,
    hour: 'numeric',
    weekday: 'short',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Sun';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const day = days.indexOf(weekday);

  return { hour, day: day === -1 ? 0 : day };
}

export function isOpenNow(contact: CrisisContact, now = new Date()): boolean {
  if (!contact.hours) return true;
  const { hour, day } = kigaliNow(now);
  return (
    contact.hours.days.includes(day) &&
    hour >= contact.hours.fromHour &&
    hour < contact.hours.toHour
  );
}

export function kigaliClock(now = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: CRISIS_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
}

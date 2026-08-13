import { Link } from 'react-router-dom';
import {
  CRISIS_CONTACTS,
  LAST_VERIFIED,
  isOpenNow,
  kigaliClock,
  type CrisisContact,
} from '../data/crisisContacts';

/**
 * Static and in-bundle. No API call, no session required — this page must render
 * when the student is logged out, when their session has expired, and while the
 * backend is asleep on Render's free tier.
 */
export function Crisis() {
  const now = new Date();
  const openNow = CRISIS_CONTACTS.filter((c) => isOpenNow(c, now));
  const closed = CRISIS_CONTACTS.filter((c) => !isOpenNow(c, now));

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-16 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="m-0 font-display text-3xl font-normal">Get help now</h1>
        <Link
          to="/"
          className="min-h-11 rounded-full border border-line px-4 py-2 text-sm text-dim no-underline"
        >
          Close
        </Link>
      </div>

      <p className="m-0 rounded-[14px] bg-crisis-soft px-4 py-3.5 text-sm text-crisis-ink">
        <strong className="block">MindEase is not an emergency service.</strong>
        No one is monitoring this app in real time. If you are in danger right now,
        call 912 or 114.
      </p>

      {openNow.length > 0 && (
        <>
          <GroupLabel open>Available right now · {kigaliClock(now)} in Kigali</GroupLabel>
          {openNow.map((c) => (
            <ContactRow key={c.id} contact={c} open />
          ))}
        </>
      )}

      {closed.length > 0 && (
        <>
          <GroupLabel open={false}>Closed right now</GroupLabel>
          {closed.map((c) => (
            <ContactRow key={c.id} contact={c} open={false} />
          ))}
        </>
      )}

      <p className="m-0 mt-2 text-center text-xs text-mute">
        Contacts last verified {LAST_VERIFIED}
      </p>
    </div>
  );
}

function GroupLabel({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div className="mt-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-mute">
      <span
        className={`size-2 shrink-0 rounded-full ${open ? 'bg-accent' : 'bg-mute'}`}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

function ContactRow({ contact, open }: { contact: CrisisContact; open: boolean }) {
  const external = contact.href.startsWith('http');

  return (
    <a
      href={contact.href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`flex min-h-[66px] items-center gap-3 rounded-[14px] border border-line bg-surface px-3.5 py-3 no-underline ${
        open ? '' : 'opacity-70'
      }`}
    >
      <span className="w-[62px] shrink-0 font-mono text-lg font-bold leading-tight text-crisis">
        {contact.display}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{contact.name}</span>
        <span className="block text-xs text-mute">{contact.description}</span>
      </span>

      <span
        className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${
          contact.hours
            ? 'bg-raised text-mute'
            : 'bg-accent-chip text-accent-chip-ink'
        }`}
      >
        {contact.hours ? contact.hours.label : '24/7'}
      </span>
    </a>
  );
}

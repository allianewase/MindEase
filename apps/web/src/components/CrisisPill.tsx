import { Link } from 'react-router-dom';

/**
 * Same position on every screen, logged in or out. A plain link, so it survives
 * a JavaScript failure, an expired session, and a sleeping backend.
 *
 * Small on purpose: a full-width red bar on every screen would tell every
 * student the app expects them to be in crisis, and would become wallpaper they
 * stop seeing. This is present without being a prediction about them.
 */
export function CrisisPill() {
  return (
    <Link
      to="/crisis"
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-crisis py-2 pl-3 pr-4 text-sm font-semibold text-on-crisis shadow-sm"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M12 8v5" />
        <path d="M12 17h.01" />
        <circle cx="12" cy="12" r="9.5" />
      </svg>
      Need help now
    </Link>
  );
}

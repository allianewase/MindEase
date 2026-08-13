import { Link } from 'react-router-dom';

/**
 * A landing page exists so the crisis link is reachable with no account.
 * Redirecting / to /login would gate it behind a session. See ticket 07.
 */
export function Landing() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 pb-16 pt-10">
      <h1 className="m-0 font-display text-4xl font-normal leading-tight">
        Someone to talk to, when you need one.
      </h1>

      <p className="m-0 max-w-prose text-lg text-dim">
        MindEase lets ALU students book a session with a university counsellor —
        without asking anyone's permission first, and without explaining yourself
        to get started.
      </p>

      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/signup"
          className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-accent px-5 font-semibold text-on-accent no-underline"
        >
          Create your account
        </Link>
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center justify-center rounded-[10px] border border-line px-5 font-semibold text-accent no-underline"
        >
          Sign in
        </Link>
      </div>

      <p className="m-0 rounded-[14px] bg-crisis-soft px-4 py-3.5 text-sm text-crisis-ink">
        <strong className="block">MindEase is not an emergency service.</strong>
        No one is monitoring this app in real time. If you are in danger right now,
        call 912 or 114, or tap <strong>Need help now</strong>.
      </p>
    </div>
  );
}

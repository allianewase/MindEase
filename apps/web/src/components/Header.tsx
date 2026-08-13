import { Link } from 'react-router-dom';
import { useState } from 'react';
import { CrisisPill } from './CrisisPill';
import { currentTheme, toggleTheme, type Theme } from '../lib/theme';

export function Header({ showCrisis = true }: { showCrisis?: boolean }) {
  const [theme, setThemeState] = useState<Theme>(() => currentTheme());

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/"
          className="font-display text-xl tracking-tight text-accent no-underline"
        >
          MindEase
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeState(toggleTheme())}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-dim"
          >
            {theme === 'dark' ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
              </svg>
            )}
          </button>

          {showCrisis && <CrisisPill />}
        </div>
      </div>
    </header>
  );
}

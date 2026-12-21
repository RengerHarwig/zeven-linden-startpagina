import { useState } from 'react';
import { buildAssetUrl } from '../lib/linksParser';

interface HeaderProps {
  showAdmin: boolean;
  onResetView: () => void;
  onOpenAdmin: () => void;
}

const SCHOOL_LOGO_PATH = 'assets/aistudio/ZLC-logo_531x531_29b35959.png';

export function Header({ showAdmin, onResetView, onOpenAdmin }: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const schoolLogoUrl = buildAssetUrl(SCHOOL_LOGO_PATH);

  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-start justify-between gap-4 px-5 pt-0 sm:px-8">
      <button
        type="button"
        onClick={onResetView}
        aria-label="Zeven Linden College — toon alle apps"
        className="mt-0 inline-flex shrink-0 cursor-pointer items-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        {logoFailed ? (
          <span className="pt-4 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
            Zeven Linden
          </span>
        ) : (
          <img
            src={schoolLogoUrl}
            alt="Zeven Linden College"
            onError={() => setLogoFailed(true)}
            className="block h-[48px] w-[48px] rounded-none object-contain sm:h-[53px] sm:w-[53px]"
          />
        )}
      </button>

      {showAdmin && (
        <button
          type="button"
          onClick={onOpenAdmin}
          className="mt-3 min-h-[40px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Beheer
        </button>
      )}
    </header>
  );
}

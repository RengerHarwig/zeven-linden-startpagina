import { useState } from 'react';
import { buildAssetUrl } from '../lib/linksParser';

interface HeaderProps {
  greeting: string;
  onResetView: () => void;
}

const SCHOOL_LOGO_PATH = 'assets/aistudio/ZLC-logo_531x531_29b35959.png';

export function Header({ greeting, onResetView }: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const schoolLogoUrl = buildAssetUrl(SCHOOL_LOGO_PATH);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/70 bg-[#F6F8FA]/85 backdrop-blur-md dark:border-slate-800/70 dark:bg-[#0B1117]/85">
      <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-4 px-5 sm:px-8">
        <div className="min-w-0 flex-1 py-3.5 sm:py-4">
          <h1
            id="page-heading"
            className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
          >
            {greeting}, welkom op de startpagina
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            Alle online apps van het Zeven Linden College overzichtelijk bij elkaar.
          </p>
        </div>

        <div className="flex shrink-0 items-start self-start pb-4 sm:pb-5">
          <button
            type="button"
            onClick={onResetView}
            aria-label="Zeven Linden College — toon alle apps"
            className="mt-0 mb-2 inline-flex shrink-0 cursor-pointer items-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            {logoFailed ? (
              <span className="py-3 font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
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
        </div>
      </div>
    </header>
  );
}

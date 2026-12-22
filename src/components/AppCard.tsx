import { useEffect, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import {
  getInitials,
  resolveLogoSrc,
  type CustomLogoEntry,
  type PortalApp,
} from '../lib/linksParser';

interface AppCardProps {
  app: PortalApp;
  isFavorite: boolean;
  customLogos: Record<string, CustomLogoEntry>;
  onToggleFavorite: (appId: string) => void;
  titleAs?: 'h3' | 'h4';
}

const FALLBACK_PALETTES = [
  'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
  'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300',
  'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300',
  'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300',
  'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300',
  'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
];

function paletteForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
}

export function AppCard({
  app,
  isFavorite,
  customLogos,
  onToggleFavorite,
  titleAs: TitleTag = 'h3',
}: AppCardProps) {
  const logoSrc = resolveLogoSrc(app.logo, customLogos, import.meta.env.BASE_URL);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [logoSrc]);

  const showImage = Boolean(logoSrc) && !imageFailed;

  return (
    <article className="group relative flex rounded-2xl border border-slate-200/90 bg-white/85 backdrop-blur-xs transition-[transform,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-emerald-700/60 dark:border-slate-800 dark:bg-[#131B24]/85 dark:hover:border-emerald-500/60">
      <a
        href={app.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${app.name} openen in nieuw tabblad`}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-4 pr-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800/80">
          {showImage ? (
            <img
              src={logoSrc ?? undefined}
              alt={`${app.name} logo`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-12 w-12 object-contain"
            />
          ) : (
            <span
              aria-hidden="true"
              className={`flex h-full w-full items-center justify-center font-display text-sm font-bold ${paletteForName(app.name)}`}
            >
              {getInitials(app.name)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <TitleTag className="truncate font-display text-[15px] font-semibold text-slate-900 transition-colors duration-150 group-hover:text-emerald-800 dark:text-slate-100 dark:group-hover:text-emerald-400">
              {app.name}
            </TitleTag>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity duration-150 group-hover:opacity-100 dark:text-slate-500"
            />
          </div>

          <p className="mt-0.5 truncate text-[13px] text-slate-600 dark:text-slate-400">
            {app.description || app.domain}
          </p>

          {app.description && (
            <p className="mt-1 truncate text-[12px] text-slate-400 dark:text-slate-500">
              {app.domain}
            </p>
          )}
        </div>
      </a>

      <button
        type="button"
        onClick={() => onToggleFavorite(app.id)}
        aria-pressed={isFavorite}
        aria-label={
          isFavorite
            ? `${app.name} verwijderen uit favorieten`
            : `${app.name} toevoegen aan favorieten`
        }
        title={isFavorite ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'}
        className={`absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
          isFavorite
            ? 'text-amber-500 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50'
            : 'text-slate-400 opacity-70 hover:bg-slate-100 hover:text-slate-700 hover:opacity-100 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200'
        }`}
      >
        <Star
          aria-hidden="true"
          className="h-4 w-4"
          fill={isFavorite ? 'currentColor' : 'none'}
        />
      </button>
    </article>
  );
}

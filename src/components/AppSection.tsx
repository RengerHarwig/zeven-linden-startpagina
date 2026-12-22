import { ChevronDown } from 'lucide-react';
import type { CustomLogoEntry, PortalApp } from '../lib/linksParser';
import { AppCard } from './AppCard';

interface AppSectionProps {
  id?: string;
  headingId: string;
  title: string;
  apps: PortalApp[];
  countSuffix?: boolean;
  keyPrefix?: string;
  collapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  favoriteSet: Set<string>;
  customLogos: Record<string, CustomLogoEntry>;
  onToggleFavorite: (appId: string) => void;
}

export function AppSection({
  id,
  headingId,
  title,
  apps,
  countSuffix = false,
  keyPrefix = '',
  collapsible = false,
  isExpanded = true,
  onToggleExpand,
  favoriteSet,
  customLogos,
  onToggleFavorite,
}: AppSectionProps) {
  const countLabel = countSuffix
    ? `${apps.length} ${apps.length === 1 ? 'app' : 'apps'}`
    : String(apps.length);
  const panelId = `${headingId}-panel`;
  const showApps = !collapsible || isExpanded;

  return (
    <section id={id} aria-labelledby={headingId}>
      {collapsible ? (
        <h2 id={headingId}>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
              isExpanded
                ? 'border-emerald-700/40 bg-white/90 text-slate-950 dark:border-emerald-500/40 dark:bg-[#131B24]/90 dark:text-white'
                : 'border-slate-200/90 bg-white/80 text-slate-800 hover:border-emerald-700/40 hover:bg-white/95 dark:border-slate-800 dark:bg-[#131B24]/80 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-[#131B24]'
            }`}
          >
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="truncate font-display text-lg font-semibold">
                {title}
              </span>
              <span aria-hidden="true" className="text-xs text-slate-400">
                ·
              </span>
              <span className="shrink-0 text-xs font-normal tabular-nums text-slate-500 dark:text-slate-400">
                {countLabel}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-150 dark:text-slate-400 ${
                isExpanded ? 'rotate-180 text-emerald-700 dark:text-emerald-400' : ''
              }`}
            />
          </button>
        </h2>
      ) : (
        <div className="mb-4 flex items-baseline gap-2">
          <h2
            id={headingId}
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {title}
          </h2>
          <span aria-hidden="true" className="text-xs text-slate-400">
            ·
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {countLabel}
          </span>
        </div>
      )}

      {showApps && (
        <div
          id={collapsible ? panelId : undefined}
          className={`grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
            collapsible ? 'mt-3.5 pb-2' : ''
          }`}
        >
          {apps.map((app) => (
            <AppCard
              key={`${keyPrefix}${app.id}`}
              app={app}
              isFavorite={favoriteSet.has(app.id)}
              customLogos={customLogos}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  );
}

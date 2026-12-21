import type { CustomLogoEntry, PortalApp } from '../lib/linksParser';
import { AppCard } from './AppCard';

interface AppSectionProps {
  id?: string;
  headingId: string;
  title: string;
  apps: PortalApp[];
  countSuffix?: boolean;
  keyPrefix?: string;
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
  favoriteSet,
  customLogos,
  onToggleFavorite,
}: AppSectionProps) {
  return (
    <section id={id} aria-labelledby={headingId}>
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
          {countSuffix
            ? `${apps.length} ${apps.length === 1 ? 'app' : 'apps'}`
            : apps.length}
        </span>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
    </section>
  );
}

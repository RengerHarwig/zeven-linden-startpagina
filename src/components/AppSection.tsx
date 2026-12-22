import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  ALL_CATEGORY,
  DEFAULT_CATEGORY,
  toSlug,
  type CustomLogoEntry,
  type PortalApp,
} from '../lib/linksParser';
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
  isSearching?: boolean;
  groupBySubcategory?: boolean;
  headerAction?: ReactNode;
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
  isSearching = false,
  groupBySubcategory = true,
  headerAction,
  onToggleExpand,
  favoriteSet,
  customLogos,
  onToggleFavorite,
}: AppSectionProps) {
  const [activeSubcategory, setActiveSubcategory] = useState<string>(ALL_CATEGORY);

  const hasSubcategories = useMemo(
    () => groupBySubcategory && apps.some((app) => app.subcategory.length > 0),
    [groupBySubcategory, apps],
  );

  const groupedSubcategories = useMemo(() => {
    if (!hasSubcategories) return [];
    const groups = new Map<string, PortalApp[]>();
    for (const app of apps) {
      const label = app.subcategory || DEFAULT_CATEGORY;
      const list = groups.get(label) ?? [];
      list.push(app);
      groups.set(label, list);
    }
    return Array.from(groups.entries());
  }, [apps, hasSubcategories]);

  const subcategoryNames = useMemo(
    () => groupedSubcategories.map(([name]) => name),
    [groupedSubcategories],
  );

  useEffect(() => {
    if (
      activeSubcategory !== ALL_CATEGORY &&
      !subcategoryNames.includes(activeSubcategory)
    ) {
      setActiveSubcategory(ALL_CATEGORY);
    }
  }, [activeSubcategory, subcategoryNames]);

  useEffect(() => {
    if (!isExpanded) {
      setActiveSubcategory(ALL_CATEGORY);
    }
  }, [isExpanded]);

  const visibleSubgroups = useMemo(() => {
    if (!hasSubcategories) return [];
    if (isSearching || activeSubcategory === ALL_CATEGORY) {
      return groupedSubcategories;
    }
    return groupedSubcategories.filter(([name]) => name === activeSubcategory);
  }, [hasSubcategories, isSearching, activeSubcategory, groupedSubcategories]);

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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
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
          {headerAction}
        </div>
      )}

      {showApps && (
        <div
          id={collapsible ? panelId : undefined}
          className={collapsible ? 'mt-3.5 pb-2' : undefined}
        >
          {hasSubcategories ? (
            <div className="space-y-5">
              {!isSearching && subcategoryNames.length > 1 && (
                <div
                  role="group"
                  aria-label={`Subcategorieën binnen ${title}`}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {[ALL_CATEGORY, ...subcategoryNames].map((sub) => {
                    const isSelected = activeSubcategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setActiveSubcategory(sub)}
                        aria-pressed={isSelected}
                        className={`inline-flex min-h-[34px] items-center rounded-lg border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                          isSelected
                            ? 'border-emerald-700 bg-emerald-700/10 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'border-slate-200/90 bg-white/80 text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-[#131B24]/80 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100'
                        }`}
                      >
                        {sub === ALL_CATEGORY ? `Alle ${title.toLowerCase()}` : sub}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="space-y-6">
                {visibleSubgroups.map(([subName, subApps]) => {
                  const subHeadingId = `${headingId}-sub-${toSlug(subName, 'sub')}`;
                  return (
                    <div key={subName} aria-labelledby={subHeadingId}>
                      <div className="mb-3 flex items-baseline gap-2">
                        <h3
                          id={subHeadingId}
                          className="font-display text-sm font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {subName}
                        </h3>
                        <span aria-hidden="true" className="text-xs text-slate-400">
                          ·
                        </span>
                        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {subApps.length}
                        </span>
                      </div>

                      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {subApps.map((app) => (
                          <AppCard
                            key={`${keyPrefix}${app.id}`}
                            app={app}
                            titleAs="h4"
                            isFavorite={favoriteSet.has(app.id)}
                            customLogos={customLogos}
                            onToggleFavorite={onToggleFavorite}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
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
          )}
        </div>
      )}
    </section>
  );
}

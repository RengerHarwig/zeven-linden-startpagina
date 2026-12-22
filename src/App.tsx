import { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Search, Star, Sun, X } from 'lucide-react';
import { AdminDrawer } from './components/AdminDrawer';
import { AppSection } from './components/AppSection';
import { Header } from './components/Header';
import { usePortalData } from './hooks/usePortalData';
import {
  ALL_CATEGORY,
  buildAssetUrl,
  FAVORITES_CATEGORY,
  IS_ADMIN_ENABLED,
  toSlug,
  type PortalApp,
} from './lib/linksParser';

const BACKGROUND_IMAGE_PATH =
  'assets/aistudio/Zeven_Linden_briefpapier_Nieuw__1__5d4c38f8.png';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Goedemorgen';
  if (hour < 18) return 'Goedemiddag';
  return 'Goedenavond';
}

export default function App() {
  const {
    activeRawText,
    hasCustomDraft,
    isLoading,
    loadError,
    parsed,
    categories,
    favoriteSet,
    favoriteApps,
    isDark,
    toggleTheme,
    customLogos,
    customLogoNames,
    toggleFavorite,
    updateLinksText,
    uploadLogos,
    resetToDefault,
  } = usePortalData();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY);
  const [openAccordionCategory, setOpenAccordionCategory] = useState<string | null | undefined>(
    undefined,
  );
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const greeting = useMemo(getGreeting, []);
  const linksFileUrl = useMemo(() => buildAssetUrl('links.txt'), []);
  const backgroundImageUrl = useMemo(() => buildAssetUrl(BACKGROUND_IMAGE_PATH), []);

  // Reset activeCategory if Favorites becomes empty or a custom category is removed
  useEffect(() => {
    if (activeCategory === FAVORITES_CATEGORY && favoriteApps.length === 0) {
      setActiveCategory(ALL_CATEGORY);
      return;
    }
    if (
      activeCategory !== ALL_CATEGORY &&
      activeCategory !== FAVORITES_CATEGORY &&
      categories.length > 0 &&
      !categories.includes(activeCategory)
    ) {
      setActiveCategory(ALL_CATEGORY);
    }
  }, [activeCategory, favoriteApps.length, categories]);

  // Keyboard shortcut "/" focuses search when no input is focused
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (isAdminOpen || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === '/' && !isEditable) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [isAdminOpen]);

  const filterOptions = useMemo(() => {
    const options: Array<{ key: string; label: string; isFavorites?: boolean }> = [
      { key: ALL_CATEGORY, label: 'Alle apps' },
    ];
    if (favoriteApps.length > 0) {
      options.push({ key: FAVORITES_CATEGORY, label: FAVORITES_CATEGORY, isFavorites: true });
    }
    for (const category of categories) {
      options.push({ key: category, label: category });
    }
    return options;
  }, [categories, favoriteApps.length]);

  const filteredApps = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return parsed.items.filter((app) => {
      const matchesCategory =
        activeCategory === ALL_CATEGORY
          ? true
          : activeCategory === FAVORITES_CATEGORY
            ? favoriteSet.has(app.id)
            : app.category === activeCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        app.name.toLowerCase().includes(normalizedQuery) ||
        app.description.toLowerCase().includes(normalizedQuery) ||
        app.category.toLowerCase().includes(normalizedQuery) ||
        app.subcategory.toLowerCase().includes(normalizedQuery) ||
        app.domain.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [parsed.items, activeCategory, favoriteSet, query]);

  const groupedApps = useMemo(() => {
    const groups = new Map<string, PortalApp[]>();
    for (const app of filteredApps) {
      const list = groups.get(app.category) ?? [];
      list.push(app);
      groups.set(app.category, list);
    }
    return Array.from(groups.entries());
  }, [filteredApps]);

  const isAccordionMode = activeCategory === ALL_CATEGORY && !query.trim() && groupedApps.length > 1;
  const firstCategory = groupedApps[0]?.[0] ?? null;
  const resolvedOpenCategory =
    openAccordionCategory === undefined
      ? firstCategory
      : openAccordionCategory === null
        ? null
        : groupedApps.some(([cat]) => cat === openAccordionCategory)
          ? openAccordionCategory
          : firstCategory;

  const handleToggleAccordion = (category: string) => {
    setOpenAccordionCategory((current) => {
      const effective = current === undefined ? firstCategory : current;
      return effective === category ? null : category;
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F6F8FA] text-slate-900 dark:bg-[#0B1117] dark:text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src={backgroundImageUrl}
          alt=""
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-right opacity-100 saturate-125 sm:w-auto sm:max-w-none sm:object-contain dark:brightness-125 dark:saturate-150"
        />
        <img
          src={backgroundImageUrl}
          alt=""
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-right opacity-75 saturate-125 sm:w-auto sm:max-w-none sm:object-contain dark:opacity-80 dark:brightness-125 dark:saturate-150"
        />
      </div>

      <Header
        showAdmin={IS_ADMIN_ENABLED}
        onResetView={() => {
          setQuery('');
          setActiveCategory(ALL_CATEGORY);
          setOpenAccordionCategory(undefined);
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-5 pt-5 pb-16 sm:px-8">
        <section aria-labelledby="page-heading" className="pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1
                id="page-heading"
                className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
              >
                {greeting}, welkom op de startpagina
              </h1>
              <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
                Alle online apps en PWA&apos;s van Zeven Linden College overzichtelijk bij elkaar.
              </p>
            </div>

            <div className="flex w-full items-center gap-2.5 lg:max-w-md">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Zoek een app of vak…"
                  aria-label="Zoek een app of categorie"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700/30 dark:border-slate-800 dark:bg-[#131B24] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Wis zoekopdracht"
                    className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3.5 hidden -translate-y-1/2 font-mono text-xs text-slate-400 sm:inline dark:text-slate-500"
                  >
                    /
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Schakel naar lichte weergave' : 'Schakel naar donkere weergave'}
                title={isDark ? 'Lichte weergave' : 'Donkere weergave'}
                className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-800 dark:bg-[#131B24] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
              >
                {isDark ? (
                  <Sun aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Moon aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {IS_ADMIN_ENABLED && hasCustomDraft && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
              <span>
                Je bekijkt een lokaal aangepaste versie van <span className="font-mono">links.txt</span>. Download het bestand in Beheer om dit op GitHub op te slaan.
              </span>
              <button
                type="button"
                onClick={resetToDefault}
                className="font-medium underline underline-offset-4 hover:text-emerald-700 dark:hover:text-emerald-100"
              >
                Herstel origineel
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Filter op categorie"
            className="mt-6 flex flex-wrap items-center gap-1.5 border-b border-slate-200/80 pb-4 dark:border-slate-800/80"
          >
            {filterOptions.map((option) => {
              const isSelected = activeCategory === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(option.key);
                    if (option.key === ALL_CATEGORY) {
                      setOpenAccordionCategory(undefined);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  }`}
                >
                  {option.isFavorites && <Star aria-hidden="true" className="h-3.5 w-3.5" />}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div id="apps-overzicht" className={isAccordionMode ? 'space-y-3.5' : 'space-y-10'}>
          {isLoading && !activeRawText ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[88px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B24]"
                />
              ))}
            </div>
          ) : loadError && !activeRawText ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-900/60 dark:bg-[#131B24]"
            >
              <p className="text-sm text-rose-700 dark:text-rose-300">{loadError}</p>
              {IS_ADMIN_ENABLED ? (
                <button
                  type="button"
                  onClick={() => setIsAdminOpen(true)}
                  className="mt-4 min-h-[40px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  Open Beheer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 min-h-[40px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  Pagina verversen
                </button>
              )}
            </div>
          ) : (
            <>
              {activeCategory === ALL_CATEGORY && !query.trim() && favoriteApps.length > 0 && (
                <AppSection
                  headingId="heading-favorites"
                  title="Jouw favorieten"
                  apps={favoriteApps}
                  keyPrefix="fav-"
                  groupBySubcategory={false}
                  favoriteSet={favoriteSet}
                  customLogos={customLogos}
                  onToggleFavorite={toggleFavorite}
                />
              )}

              {groupedApps.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#131B24]">
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Geen apps gevonden
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Probeer een andere zoekterm of kies een andere categorie.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCategory(ALL_CATEGORY);
                    }}
                    className="mt-4 min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    Toon alle apps
                  </button>
                </div>
              ) : (
                groupedApps.map(([category, apps]) => {
                  const categorySlug = toSlug(category, 'categorie');
                  return (
                    <AppSection
                      key={category}
                      id={`categorie-${categorySlug}`}
                      headingId={`heading-${categorySlug}`}
                      title={category}
                      apps={apps}
                      countSuffix
                      collapsible={isAccordionMode}
                      isExpanded={!isAccordionMode || resolvedOpenCategory === category}
                      isSearching={Boolean(query.trim())}
                      onToggleExpand={() => handleToggleAccordion(category)}
                      favoriteSet={favoriteSet}
                      customLogos={customLogos}
                      onToggleFavorite={toggleFavorite}
                    />
                  );
                })
              )}
            </>
          )}
        </div>
      </main>

      <footer className="relative z-10 border-t border-slate-200/80 bg-[#F6F8FA]/80 py-6 backdrop-blur-xs dark:border-slate-800/80 dark:bg-[#0B1117]/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-xs text-slate-500 sm:px-8 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>Zeven Linden College</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {IS_ADMIN_ENABLED
                ? `${parsed.items.length} apps geladen uit links.txt`
                : `${parsed.items.length} apps`}
            </span>
          </div>
          {IS_ADMIN_ENABLED && (
            <div className="flex items-center gap-4">
              <a
                href={linksFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-slate-200"
              >
                Bekijk links.txt
              </a>
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-slate-200"
              >
                Beheer &amp; export
              </button>
            </div>
          )}
        </div>
      </footer>

      {IS_ADMIN_ENABLED && (
        <AdminDrawer
          isOpen={isAdminOpen}
          rawText={activeRawText}
          warnings={parsed.warnings}
          categories={categories}
          hasCustomDraft={hasCustomDraft}
          customLogoNames={customLogoNames}
          onClose={() => setIsAdminOpen(false)}
          onUpdateText={updateLinksText}
          onUploadLogos={uploadLogos}
          onResetToDefault={resetToDefault}
        />
      )}
    </div>
  );
}

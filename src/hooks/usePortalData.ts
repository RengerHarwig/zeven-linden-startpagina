import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clearFavoritesQueryParam,
  readFavoritesFromUrl,
} from '../lib/favoritesSync';
import {
  buildAssetUrl,
  IS_ADMIN_ENABLED,
  parseLinksText,
  type CustomLogoEntry,
} from '../lib/linksParser';

const STORAGE_KEYS = {
  favorites: 'zl_start_favorites_v1',
  theme: 'zl_start_theme_v1',
  draftLinks: 'zl_start_draft_links_v1',
} as const;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function readStoredFavorites(): string[] {
  const raw = readStorage(STORAGE_KEYS.favorites);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function readInitialTheme(): boolean {
  const saved = readStorage(STORAGE_KEYS.theme);
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function usePortalData() {
  const [serverLinksText, setServerLinksText] = useState('');
  const [draftLinksText, setDraftLinksText] = useState<string | null>(() =>
    IS_ADMIN_ENABLED ? readStorage(STORAGE_KEYS.draftLinks) : null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(readStoredFavorites);
  const [pendingUrlFavorites, setPendingUrlFavorites] = useState<string[] | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [customLogos, setCustomLogos] = useState<Record<string, CustomLogoEntry>>({});

  const customLogosRef = useRef<Record<string, CustomLogoEntry>>({});
  const hasProcessedUrlFavRef = useRef(false);
  const activeRawText = draftLinksText ?? serverLinksText;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    writeStorage(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLinksFile() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await fetch(buildAssetUrl('links.txt'), {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        setServerLinksText(await response.text());
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setLoadError(
            IS_ADMIN_ENABLED
              ? 'Kon links.txt niet laden. Upload een bestand via Beheer of ververs de pagina.'
              : 'Kon links.txt niet laden. Ververs de pagina of probeer het later opnieuw.',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadLinksFile();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      Object.values(customLogosRef.current).forEach((entry) => URL.revokeObjectURL(entry.url));
    };
  }, []);

  const parsed = useMemo(() => parseLinksText(activeRawText), [activeRawText]);

  // Process ?fav= bookmark/QR sync parameter once apps are loaded
  useEffect(() => {
    if (hasProcessedUrlFavRef.current || parsed.items.length === 0) return;
    hasProcessedUrlFavRef.current = true;

    const incoming = readFavoritesFromUrl();
    if (!incoming) return;

    const validIds = new Set(parsed.items.map((item) => item.id));
    const validIncoming = incoming.filter((id) => validIds.has(id));

    if (validIncoming.length === 0) {
      clearFavoritesQueryParam();
      return;
    }

    const currentValid = favorites.filter((id) => validIds.has(id));
    const currentSet = new Set(currentValid);
    const isSame =
      validIncoming.length === currentSet.size &&
      validIncoming.every((id) => currentSet.has(id));

    if (isSame) {
      clearFavoritesQueryParam();
      return;
    }

    if (currentValid.length === 0) {
      setFavorites(validIncoming);
      writeStorage(STORAGE_KEYS.favorites, JSON.stringify(validIncoming));
      setSyncNotice(
        `${validIncoming.length} ${validIncoming.length === 1 ? 'favoriet' : 'favorieten'} geladen via je persoonlijke link.`,
      );
      clearFavoritesQueryParam();
      return;
    }

    setPendingUrlFavorites(validIncoming);
  }, [parsed.items, favorites]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const item of parsed.items) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        ordered.push(item.category);
      }
    }
    return ordered;
  }, [parsed.items]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const favoriteApps = useMemo(
    () => parsed.items.filter((app) => favoriteSet.has(app.id)),
    [parsed.items, favoriteSet],
  );

  const validFavoriteIds = useMemo(
    () => favoriteApps.map((app) => app.id),
    [favoriteApps],
  );

  const customLogoNames = useMemo(
    () => Object.values(customLogos).map((entry) => entry.name).sort(),
    [customLogos],
  );

  const toggleFavorite = (appId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId];
      writeStorage(STORAGE_KEYS.favorites, JSON.stringify(next));
      return next;
    });
  };

  const applyPendingFavorites = (mode: 'merge' | 'replace') => {
    if (!pendingUrlFavorites) return;
    const next =
      mode === 'merge'
        ? Array.from(new Set([...favorites, ...pendingUrlFavorites]))
        : pendingUrlFavorites;
    setFavorites(next);
    writeStorage(STORAGE_KEYS.favorites, JSON.stringify(next));
    setSyncNotice(
      mode === 'merge'
        ? 'Favorieten uit de link zijn samengevoegd met je huidige lijst.'
        : `${pendingUrlFavorites.length} ${pendingUrlFavorites.length === 1 ? 'favoriet' : 'favorieten'} overgenomen uit de link.`,
    );
    setPendingUrlFavorites(null);
    clearFavoritesQueryParam();
  };

  const dismissPendingFavorites = () => {
    setPendingUrlFavorites(null);
    clearFavoritesQueryParam();
  };

  const dismissSyncNotice = () => {
    setSyncNotice(null);
  };

  const updateLinksText = (nextText: string) => {
    setDraftLinksText(nextText);
    writeStorage(STORAGE_KEYS.draftLinks, nextText);
  };

  const uploadLogos = (files: File[]) => {
    const next = { ...customLogosRef.current };
    for (const file of files) {
      const key = file.name.toLowerCase();
      if (next[key]) {
        URL.revokeObjectURL(next[key].url);
      }
      next[key] = { name: file.name, url: URL.createObjectURL(file) };
    }
    customLogosRef.current = next;
    setCustomLogos(next);
  };

  const resetToDefault = () => {
    setDraftLinksText(null);
    Object.values(customLogosRef.current).forEach((entry) => URL.revokeObjectURL(entry.url));
    customLogosRef.current = {};
    setCustomLogos({});
    writeStorage(STORAGE_KEYS.draftLinks, null);
  };

  return {
    activeRawText,
    hasCustomDraft: draftLinksText !== null,
    isLoading,
    loadError,
    parsed,
    categories,
    favoriteSet,
    favoriteApps,
    validFavoriteIds,
    pendingUrlFavorites,
    syncNotice,
    isDark,
    toggleTheme: () => setIsDark((prev) => !prev),
    customLogos,
    customLogoNames,
    toggleFavorite,
    applyPendingFavorites,
    dismissPendingFavorites,
    dismissSyncNotice,
    updateLinksText,
    uploadLogos,
    resetToDefault,
  };
}

import QRCode from 'qrcode';

export const FAVORITES_QUERY_PARAM = 'fav';
const MAX_SHARED_FAVORITES = 100;
const SAFE_ID_PATTERN = /^[a-z0-9-]+$/;

/**
 * Builds a shareable/bookmarkable URL containing the user's selected favorite IDs.
 * Preserves the current origin and path (important for GitHub Pages subpaths).
 */
export function buildFavoritesSyncUrl(favoriteIds: string[]): string {
  const url = new URL(window.location.href);
  url.hash = '';
  if (favoriteIds.length > 0) {
    url.searchParams.set(FAVORITES_QUERY_PARAM, favoriteIds.join(','));
  } else {
    url.searchParams.delete(FAVORITES_QUERY_PARAM);
  }
  return url.toString();
}

/**
 * Reads and sanitizes favorite IDs from the current URL query string.
 * Returns null when the ?fav= parameter is not present.
 */
export function readFavoritesFromUrl(): string[] | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has(FAVORITES_QUERY_PARAM)) return null;

    const raw = params.get(FAVORITES_QUERY_PARAM) ?? '';
    const unique: string[] = [];
    const seen = new Set<string>();

    for (const part of raw.split(',')) {
      const id = part.trim().toLowerCase();
      if (!id || !SAFE_ID_PATTERN.test(id) || seen.has(id)) continue;
      seen.add(id);
      unique.push(id);
      if (unique.length >= MAX_SHARED_FAVORITES) break;
    }

    return unique;
  } catch {
    return null;
  }
}

/**
 * Removes the ?fav= parameter from the browser address bar without reloading the page.
 */
export function clearFavoritesQueryParam(): void {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(FAVORITES_QUERY_PARAM)) return;
    url.searchParams.delete(FAVORITES_QUERY_PARAM);
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history API restrictions
  }
}

/**
 * Generates an SVG path and module size for a QR code completely client-side.
 * Never sends URLs to external services.
 */
export function createQrSvgData(value: string): { size: number; path: string } | null {
  try {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const segments: string[] = [];

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (data[row * size + col]) {
          segments.push(`M${col} ${row}h1v1h-1z`);
        }
      }
    }

    return { size, path: segments.join('') };
  } catch {
    return null;
  }
}

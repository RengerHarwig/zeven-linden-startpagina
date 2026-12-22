export interface PortalApp {
  id: string;
  name: string;
  url: string;
  domain: string;
  logo: string;
  category: string;
  subcategory: string;
  description: string;
}

export interface CustomLogoEntry {
  name: string;
  url: string;
}

export interface ParseWarning {
  line: number;
  message: string;
}

export interface ParseResult {
  items: PortalApp[];
  warnings: ParseWarning[];
}

export const ALL_CATEGORY = 'Alles';
export const FAVORITES_CATEGORY = 'Favorieten';
export const DEFAULT_CATEGORY = 'Algemeen';

/**
 * Enables the admin drawer only inside the Google AI Studio / local Vite dev server.
 * Vite folds import.meta.env.DEV to false on production builds (GitHub Pages / hosting),
 * removing the admin button and tree-shaking the admin UI out of the published bundle.
 */
export const IS_ADMIN_ENABLED =
  import.meta.env.DEV &&
  (typeof window === 'undefined' || !window.location.hostname.endsWith('.github.io'));

export const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
export const EXPLICIT_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
export const HOST_WITH_PORT_PATTERN = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}:\d+(?:\/|$)/;

export const MAX_LINKS_FILE_BYTES = 256 * 1024;
export const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_LOGO_FILES = 50;

/**
 * Builds a normalized public asset URL relative to Vite's BASE_URL.
 */
export function buildAssetUrl(relativePath: string, baseUrl = import.meta.env.BASE_URL): string {
  const prefix = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${prefix}${relativePath.replace(/^\/+/, '')}`;
}

/**
 * Validates that a URL strictly uses http: or https:, rejects explicit non-HTTP(S)
 * schemes before normalization, and blocks embedded username/password credentials.
 */
export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('//')) return null;

  const hasHttpScheme = /^https?:\/\//i.test(trimmed);
  if (!hasHttpScheme && EXPLICIT_SCHEME_PATTERN.test(trimmed) && !HOST_WITH_PORT_PATTERN.test(trimmed)) {
    return null;
  }

  const candidate = hasHttpScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    if (!parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Extracts a clean hostname for subtle unboxed display.
 * Unwraps Google domain-login redirect URLs so cards show the target service host.
 */
export function extractDomain(validUrl: string): string {
  try {
    const parsed = new URL(validUrl);
    if (parsed.hostname === 'accounts.google.com') {
      const target = parsed.searchParams.get('continue');
      if (target) {
        const safeTarget = sanitizeHttpUrl(target);
        if (safeTarget) {
          return new URL(safeTarget).hostname.replace(/^www\./, '');
        }
      }
    }
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Normalizes a logo reference to either a safe local filename (inside /logos/) or a valid https URL.
 */
export function sanitizeLogoRef(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (/^https:\/\//i.test(trimmed)) {
    return sanitizeHttpUrl(trimmed) ?? '';
  }

  const normalized = trimmed.replace(/^\.?\/?logos\//i, '');
  if (normalized.includes('..') || !SAFE_FILENAME_PATTERN.test(normalized)) {
    return '';
  }

  return normalized;
}

/**
 * Resolves a logo reference against uploaded preview logos first (O(1) lowercase lookup),
 * then the public /logos/ directory.
 */
export function resolveLogoSrc(
  logoRef: string,
  customLogos: Record<string, CustomLogoEntry>,
  baseUrl = import.meta.env.BASE_URL,
): string | null {
  if (!logoRef) return null;
  if (/^https:\/\//i.test(logoRef)) return logoRef;

  const uploaded = customLogos[logoRef.toLowerCase()];
  if (uploaded) return uploaded.url;

  return buildAssetUrl(`logos/${encodeURIComponent(logoRef)}`, baseUrl);
}

/**
 * Strips line breaks, pipe delimiters, and section brackets so fields cannot
 * corrupt the links.txt format or inject extra rows/sections.
 */
export function sanitizeTextField(raw: string): string {
  return raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/[|[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits a section heading such as "Tools / 3D ontwerpen" into main category and optional subcategory.
 */
export function parseCategoryHeading(raw: string): { category: string; subcategory: string } {
  const cleaned = sanitizeTextField(raw);
  if (!cleaned) {
    return { category: DEFAULT_CATEGORY, subcategory: '' };
  }

  const slashIndex = cleaned.indexOf('/');
  if (slashIndex === -1) {
    return { category: cleaned, subcategory: '' };
  }

  const category = cleaned.slice(0, slashIndex).trim();
  const subcategory = cleaned.slice(slashIndex + 1).trim();
  if (!category) {
    return { category: subcategory || DEFAULT_CATEGORY, subcategory: '' };
  }

  return { category, subcategory };
}

function formatCategoryHeading(category: string, subcategory: string): string {
  return subcategory ? `${category} / ${subcategory}` : category;
}

function normalizeSectionKey(raw: string): string {
  const { category, subcategory } = parseCategoryHeading(raw);
  return subcategory
    ? `${category.toLowerCase()}/${subcategory.toLowerCase()}`
    : category.toLowerCase();
}

/**
 * Converts arbitrary text into a valid HTML5 ID slug without whitespace or special characters.
 */
export function toSlug(value: string, fallback = 'item'): string {
  const normalized = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return normalized || fallback;
}

/**
 * Sanitizes an app name and removes leading comment markers (# or //).
 */
export function sanitizeAppName(raw: string): string {
  return sanitizeTextField(raw).replace(/^(?:#+|\/\/+)\s*/, '').trim();
}

function formatAppLine(app: {
  name: string;
  url: string;
  logo: string;
  description: string;
}): string {
  const cols = [app.name, app.url, app.logo, app.description];
  while (cols.length > 2 && !cols[cols.length - 1]) {
    cols.pop();
  }
  return cols.join(' | ');
}

/**
 * Inserts a new app under its matching [Category] section while preserving
 * all existing comments, blank lines, and custom ordering in links.txt.
 */
export function appendAppToLinksText(
  rawText: string,
  draft: { name: string; url: string; logo: string; category: string; description: string },
): string {
  const safeName = sanitizeAppName(draft.name);
  const safeUrl = sanitizeHttpUrl(draft.url);
  if (!safeName || !safeUrl) return rawText;

  const parsedHeading = parseCategoryHeading(draft.category);
  const safeCategoryHeading = formatCategoryHeading(
    parsedHeading.category,
    parsedHeading.subcategory,
  );
  const formattedLine = formatAppLine({
    name: safeName,
    url: safeUrl,
    logo: sanitizeLogoRef(draft.logo),
    description: sanitizeTextField(draft.description),
  });

  if (!rawText.trim()) {
    return `[${safeCategoryHeading}]\n${formattedLine}\n`;
  }

  const lines = rawText.split(/\r?\n/);
  const targetKey = normalizeSectionKey(safeCategoryHeading);

  let sectionStart = -1;
  let sectionEnd = lines.length;

  for (let i = 0; i < lines.length; i += 1) {
    const match = /^\[(.+)\]$/.exec(lines[i].trim());
    if (!match) continue;
    const heading = normalizeSectionKey(match[1]);
    if (sectionStart === -1) {
      if (heading === targetKey) {
        sectionStart = i;
      }
    } else {
      sectionEnd = i;
      break;
    }
  }

  if (sectionStart !== -1) {
    let insertAt = sectionEnd;
    while (insertAt > sectionStart + 1 && lines[insertAt - 1].trim() === '') {
      insertAt -= 1;
    }
    lines.splice(insertAt, 0, formattedLine);
    return `${lines.join('\n').replace(/\n*$/, '')}\n`;
  }

  const trimmedEnd = rawText.replace(/\s+$/, '');
  return `${trimmedEnd}\n\n[${safeCategoryHeading}]\n${formattedLine}\n`;
}

/**
 * Parses a human-editable plain-text links file.
 * Supports:
 * - [Category] section headers
 * - Pipe (|) or semicolon (;) separated fields:
 *   Naam | URL | logo.svg | Omschrijving
 *   Naam | URL | logo.svg | Categorie | Omschrijving
 * - Comment lines starting with # or //
 */
export function parseLinksText(content: string): ParseResult {
  const items: PortalApp[] = [];
  const warnings: ParseWarning[] = [];
  const seenIds = new Map<string, number>();

  let currentCategory = DEFAULT_CATEGORY;
  let currentSubcategory = '';
  const lines = content.split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = rawLine.trim();

    if (!line || line.startsWith('#') || line.startsWith('//')) {
      return;
    }

    const sectionMatch = /^\[(.+)\]$/.exec(line);
    if (sectionMatch) {
      const parsedHeading = parseCategoryHeading(sectionMatch[1]);
      if (parsedHeading.category) {
        currentCategory = parsedHeading.category;
        currentSubcategory = parsedHeading.subcategory;
      }
      return;
    }

    const delimiter = line.includes('|') ? '|' : ';';
    const parts = line.split(delimiter).map((part) => part.trim());

    if (parts.length < 2) {
      warnings.push({
        line: lineNumber,
        message: 'Verwacht minimaal "Naam | URL".',
      });
      return;
    }

    const name = sanitizeAppName(parts[0]);
    const safeUrl = sanitizeHttpUrl(parts[1]);

    if (!name) {
      warnings.push({ line: lineNumber, message: 'Naam ontbreekt.' });
      return;
    }

    if (!safeUrl) {
      warnings.push({
        line: lineNumber,
        message: `Ongeldige of onveilige URL voor "${name}".`,
      });
      return;
    }

    const rawLogo = parts[2] ?? '';
    const logo = sanitizeLogoRef(rawLogo);
    if (rawLogo && !logo) {
      warnings.push({
        line: lineNumber,
        message: `Ongeldige bestandsnaam voor logo bij "${name}" (overgeslagen).`,
      });
    }

    let category = currentCategory;
    let subcategory = currentSubcategory;
    let description = '';

    if (parts.length >= 5) {
      const inlineCategory = sanitizeTextField(parts[3]);
      if (inlineCategory) {
        const parsedInline = parseCategoryHeading(inlineCategory);
        category = parsedInline.category;
        subcategory = parsedInline.subcategory;
      }
      description = sanitizeTextField(parts.slice(4).join(' · '));
    } else if (parts.length === 4) {
      description = sanitizeTextField(parts[3]);
    }

    const baseId = toSlug(
      subcategory ? `${category}-${subcategory}-${name}` : `${category}-${name}`,
      `app-${lineNumber}`,
    );
    const count = (seenIds.get(baseId) ?? 0) + 1;
    seenIds.set(baseId, count);

    items.push({
      id: count === 1 ? baseId : `${baseId}-${count}`,
      name,
      url: safeUrl,
      domain: extractDomain(safeUrl),
      logo,
      category,
      subcategory,
      description,
    });
  });

  return { items, warnings };
}

/**
 * Returns deterministic monogram initials for apps without a logo file.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

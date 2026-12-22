import {
  DEFAULT_CATEGORY,
  EXPLICIT_SCHEME_PATTERN,
  HOST_WITH_PORT_PATTERN,
  SAFE_FILENAME_PATTERN,
} from './linksParser';

/**
 * Generates a compact, zero-dependency, OWASP-safe standalone HTML file
 * that dynamically reads ./links.txt and loads icons from ./logos/.
 * Validation patterns and defaults are injected directly from linksParser.ts
 * so both runtimes share one source of truth.
 */
export function buildStandaloneHtml(fallbackLinksText: string): string {
  const escapedFallback = JSON.stringify(fallbackLinksText)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  const safeLogoPattern = JSON.stringify(SAFE_FILENAME_PATTERN.source);
  const explicitSchemePattern = JSON.stringify(EXPLICIT_SCHEME_PATTERN.source);
  const hostWithPortPattern = JSON.stringify(HOST_WITH_PORT_PATTERN.source);
  const defaultCategory = JSON.stringify(DEFAULT_CATEGORY);

  return `<!doctype html>
<html lang="nl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Zeven Linden Startpagina</title>
  <link rel="icon" type="image/png" href="./assets/aistudio/ZLC-logo_531x531_29b35959.png" />
  <style>
    :root {
      --bg: #f6f8fa;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #15803d;
      --accent-soft: #dcfce7;
      --radius: 14px;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b1117;
        --surface: #131b24;
        --border: #222e3c;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --accent: #22c55e;
        --accent-soft: #14532d;
      }
    }
    * { box-sizing: border-box; }
    html { scrollbar-gutter: stable; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background-color: var(--bg);
      background-image:
        url("./assets/aistudio/Zeven_Linden_briefpapier_Nieuw__1__5d4c38f8.png"),
        url("./assets/aistudio/Zeven_Linden_briefpapier_Nieuw__1__5d4c38f8.png");
      background-repeat: no-repeat;
      background-position: right top;
      background-size: auto 100%;
      background-attachment: fixed;
      color: var(--text);
      line-height: 1.5;
    }
    .wrap { max-width: 1140px; margin: 0 auto; padding: 0 20px 48px; }
    header {
      position: sticky; top: 0; z-index: 30;
      background: color-mix(in srgb, var(--bg) 88%, transparent);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .header-inner {
      max-width: 1140px; margin: 0 auto; padding: 0 20px;
      display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
    }
    .header-copy { flex: 1 1 auto; min-width: 0; padding: 14px 0; }
    .header-inner h1 {
      margin: 0; font-size: 2rem; font-weight: 700; line-height: 1.2;
      letter-spacing: -0.02em;
    }
    .header-subtitle {
      margin: 6px 0 0; font-size: 0.95rem; color: var(--muted);
    }
    .brand-logo { width: 53px; height: 53px; margin: 0 0 18px; border-radius: 0; object-fit: contain; display: block; flex-shrink: 0; align-self: flex-start; }
    .toolbar {
      display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
      margin: 24px 0;
    }
    .search {
      flex: 1 1 280px; min-height: 44px; padding: 10px 14px; border-radius: 10px;
      border: 1px solid var(--border); background: var(--surface);
      color: var(--text); font-size: 0.95rem;
    }
    .search:focus-visible, .tab:focus-visible, .card:focus-visible {
      outline: 2px solid var(--accent); outline-offset: 2px;
    }
    .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    .tab {
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      min-height: 40px; padding: 8px 14px; border-radius: 8px; font: inherit;
      font-size: 0.875rem; font-weight: 500; cursor: pointer;
    }
    .tab[aria-pressed="true"] {
      background: var(--accent); border-color: var(--accent); color: #ffffff;
    }
    section { margin-top: 20px; }
    section h2 { margin: 0 0 14px; font-size: 1.05rem; font-weight: 600; }
    .acc-heading { margin: 0; }
    .acc-btn {
      width: 100%; display: flex; align-items: center; justify-content: space-between;
      gap: 12px; padding: 12px 16px; border-radius: 12px; border: 1px solid var(--border);
      background: var(--surface); color: var(--text); font: inherit; font-size: 1rem;
      font-weight: 600; text-align: left; cursor: pointer;
    }
    .acc-btn[aria-expanded="true"] { border-color: var(--accent); }
    .acc-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .acc-meta { font-size: 0.8rem; font-weight: 400; color: var(--muted); }
    .acc-panel { margin-top: 14px; }
    .subtabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
    .subtab {
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      min-height: 34px; padding: 5px 12px; border-radius: 8px; font: inherit;
      font-size: 0.8rem; font-weight: 500; cursor: pointer;
    }
    .subtab[aria-pressed="true"] {
      border-color: var(--accent); background: var(--accent-soft); color: var(--accent);
    }
    .subtab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .subgroup { margin-top: 18px; }
    .subgroup:first-child { margin-top: 0; }
    .subgroup h3 { margin: 0 0 10px; font-size: 0.9rem; font-weight: 600; color: var(--muted); }
    .grid {
      display: grid; gap: 14px;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    }
    .card {
      display: flex; align-items: center; gap: 14px; padding: 14px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); text-decoration: none; color: inherit;
      transition: transform 150ms ease, border-color 150ms ease;
    }
    .card:hover { transform: translateY(-2px); border-color: var(--accent); }
    .logo {
      width: 48px; height: 48px; border-radius: 10px; flex-shrink: 0;
      object-fit: contain; background: var(--bg);
    }
    .fallback {
      width: 48px; height: 48px; border-radius: 10px; flex-shrink: 0;
      display: grid; place-items: center; font-weight: 700; font-size: 0.95rem;
      background: var(--accent-soft); color: var(--accent);
    }
    .meta { min-width: 0; }
    .title { font-weight: 600; font-size: 0.95rem; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .desc { margin-top: 3px; font-size: 0.8125rem; line-height: 1.35; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .empty { padding: 36px 16px; text-align: center; color: var(--muted); }
    @media (prefers-reduced-motion: reduce) {
      .card { transition: none; }
      .card:hover { transform: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="header-copy">
        <h1 id="greeting">Welkom op de startpagina</h1>
        <p class="header-subtitle">Alle online apps van het Zeven Linden College overzichtelijk bij elkaar.</p>
      </div>
      <img class="brand-logo" src="./assets/aistudio/ZLC-logo_531x531_29b35959.png" alt="Zeven Linden College" />
    </div>
  </header>
  <div class="wrap">
    <main>
      <div class="toolbar">
        <input id="search" class="search" type="search" placeholder="Zoek een app of categorie... (/)" aria-label="Zoek een app" />
        <div id="tabs" class="tabs" role="group" aria-label="Categorieën"></div>
      </div>
      <div id="content"></div>
    </main>
  </div>
  <script>
    const FALLBACK_TEXT = ${escapedFallback};
    const DEFAULT_CATEGORY = ${defaultCategory};
    const SAFE_LOGO_RE = new RegExp(${safeLogoPattern});
    const EXPLICIT_SCHEME_RE = new RegExp(${explicitSchemePattern});
    const HOST_WITH_PORT_RE = new RegExp(${hostWithPortPattern});
    let allApps = [];
    let activeCategory = 'Alles';
    let openAccordionCategory = undefined;
    const activeSubcategories = new Map();

    function sanitizeTextField(raw) {
      return raw.replace(/[\\r\\n]+/g, ' ').replace(/[|[\\]]/g, ' ').replace(/\\s+/g, ' ').trim();
    }

    function sanitizeAppName(raw) {
      return sanitizeTextField(raw).replace(/^(?:#+|\\/\\/+)\s*/, '').trim();
    }

    function toSlug(value, fallback) {
      const s = value.normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return s || fallback || 'sectie';
    }

    function sanitizeHttpUrl(raw) {
      const t = raw.trim();
      if (!t || t.startsWith('//')) return null;
      const hasHttp = /^https?:\\/\\//i.test(t);
      if (!hasHttp && EXPLICIT_SCHEME_RE.test(t) && !HOST_WITH_PORT_RE.test(t)) return null;
      const c = hasHttp ? t : 'https://' + t;
      try {
        const u = new URL(c);
        if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
        if (u.username || u.password || !u.hostname.includes('.')) return null;
        return u.href;
      } catch { return null; }
    }

    function sanitizeLogoSrc(raw) {
      const t = raw.trim();
      if (!t) return '';
      if (/^https:\\/\\//i.test(t)) return sanitizeHttpUrl(t) || '';
      const normalized = t.replace(/^\\.?\\/?logos\\//i, '');
      if (normalized.includes('..') || !SAFE_LOGO_RE.test(normalized)) return '';
      return './logos/' + encodeURIComponent(normalized);
    }

    function parseCategoryHeading(raw) {
      const cleaned = sanitizeTextField(raw);
      if (!cleaned) return { category: DEFAULT_CATEGORY, subcategory: '' };
      const idx = cleaned.indexOf('/');
      if (idx === -1) return { category: cleaned, subcategory: '' };
      const category = cleaned.slice(0, idx).trim();
      const subcategory = cleaned.slice(idx + 1).trim();
      if (!category) return { category: subcategory || DEFAULT_CATEGORY, subcategory: '' };
      return { category, subcategory };
    }

    function parseLinksText(text) {
      const items = [];
      let cat = DEFAULT_CATEGORY;
      let subcat = '';
      for (const raw of text.split(/\\r?\\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith('#') || line.startsWith('//')) continue;
        const m = /^\\[(.+)\\]$/.exec(line);
        if (m) {
          const parsedHeading = parseCategoryHeading(m[1]);
          if (parsedHeading.category) {
            cat = parsedHeading.category;
            subcat = parsedHeading.subcategory;
          }
          continue;
        }
        const parts = line.split(line.includes('|') ? '|' : ';').map(s => s.trim());
        const name = sanitizeAppName(parts[0] || '');
        const url = sanitizeHttpUrl(parts[1] || '');
        if (!name || !url) continue;
        const logo = sanitizeLogoSrc(parts[2] || '');
        let category = cat;
        let subcategory = subcat;
        if (parts.length >= 5) {
          const inlineCat = sanitizeTextField(parts[3]);
          if (inlineCat) {
            const p = parseCategoryHeading(inlineCat);
            category = p.category;
            subcategory = p.subcategory;
          }
        }
        const description = parts.length >= 5
          ? sanitizeTextField(parts.slice(4).join(' · '))
          : sanitizeTextField(parts[3] || '');
        items.push({ name, url, logo, category, subcategory, description });
      }
      return items;
    }

    function getInitials(name) {
      const w = name.trim().split(/\\s+/).filter(Boolean);
      if (w.length === 0) return '?';
      return w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : w[0].slice(0, 2).toUpperCase();
    }

    function createCard(app) {
      const a = document.createElement('a');
      a.className = 'card';
      a.href = app.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const fallback = document.createElement('span');
      fallback.className = 'fallback';
      fallback.setAttribute('aria-hidden', 'true');
      fallback.textContent = getInitials(app.name);

      if (app.logo) {
        const img = document.createElement('img');
        img.className = 'logo';
        img.src = app.logo;
        img.alt = app.name + ' logo';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => img.replaceWith(fallback));
        a.appendChild(img);
      } else {
        a.appendChild(fallback);
      }

      const meta = document.createElement('div');
      meta.className = 'meta';
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = app.name;
      meta.appendChild(title);
      if (app.description) {
        const desc = document.createElement('div');
        desc.className = 'desc';
        desc.textContent = app.description;
        desc.title = app.description;
        meta.appendChild(desc);
      }
      a.appendChild(meta);
      return a;
    }

    function render() {
      const query = document.getElementById('search').value.trim().toLowerCase();
      const filtered = allApps.filter(app => {
        const catOk = activeCategory === 'Alles' || app.category === activeCategory;
        const qOk = !query || (app.name + ' ' + app.description + ' ' + app.category + ' ' + app.subcategory).toLowerCase().includes(query);
        return catOk && qOk;
      });

      const container = document.getElementById('content');
      container.replaceChildren();

      if (filtered.length === 0) {
        const p = document.createElement('p');
        p.className = 'empty';
        p.textContent = 'Geen apps gevonden.';
        container.appendChild(p);
        return;
      }

      const groups = new Map();
      for (const app of filtered) {
        if (!groups.has(app.category)) groups.set(app.category, []);
        groups.get(app.category).push(app);
      }

      const entries = Array.from(groups.entries());
      const isAccordion = activeCategory === 'Alles' && !query && entries.length > 1;
      const firstCat = entries[0] ? entries[0][0] : null;
      const resolvedOpen =
        openAccordionCategory === undefined
          ? firstCat
          : openAccordionCategory === null
            ? null
            : groups.has(openAccordionCategory)
              ? openAccordionCategory
              : firstCat;

      for (const [cat, apps] of entries) {
        const slug = toSlug(cat, 'categorie');
        const headingId = 'heading-' + slug;
        const panelId = headingId + '-panel';
        const isExpanded = !isAccordion || resolvedOpen === cat;
        const sec = document.createElement('section');
        sec.id = 'categorie-' + slug;
        sec.setAttribute('aria-labelledby', headingId);

        if (isAccordion) {
          const h2 = document.createElement('h2');
          h2.id = headingId;
          h2.className = 'acc-heading';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'acc-btn';
          btn.setAttribute('aria-expanded', String(isExpanded));
          btn.setAttribute('aria-controls', panelId);
          const label = document.createElement('span');
          label.textContent = cat + ' · ';
          const count = document.createElement('span');
          count.className = 'acc-meta';
          count.textContent = apps.length + (apps.length === 1 ? ' app' : ' apps');
          label.appendChild(count);
          const arrow = document.createElement('span');
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = isExpanded ? '▴' : '▾';
          btn.append(label, arrow);
          btn.addEventListener('click', () => {
            openAccordionCategory = resolvedOpen === cat ? null : cat;
            render();
          });
          h2.appendChild(btn);
          sec.appendChild(h2);
        } else {
          const h2 = document.createElement('h2');
          h2.id = headingId;
          h2.textContent = cat;
          sec.appendChild(h2);
        }

        if (isExpanded) {
          const panel = document.createElement('div');
          if (isAccordion) {
            panel.id = panelId;
            panel.className = 'acc-panel';
          }

          const hasSubs = apps.some(a => a.subcategory);
          if (hasSubs) {
            const subGroups = new Map();
            for (const app of apps) {
              const label = app.subcategory || DEFAULT_CATEGORY;
              if (!subGroups.has(label)) subGroups.set(label, []);
              subGroups.get(label).push(app);
            }
            const subNames = Array.from(subGroups.keys());
            let selectedSub = activeSubcategories.get(cat) || 'Alles';
            if (selectedSub !== 'Alles' && !subGroups.has(selectedSub)) {
              selectedSub = 'Alles';
              activeSubcategories.set(cat, 'Alles');
            }

            if (!query && subNames.length > 1) {
              const subBar = document.createElement('div');
              subBar.className = 'subtabs';
              subBar.setAttribute('role', 'group');
              subBar.setAttribute('aria-label', 'Subcategorieën binnen ' + cat);
              for (const sub of ['Alles', ...subNames]) {
                const subBtn = document.createElement('button');
                subBtn.type = 'button';
                subBtn.className = 'subtab';
                subBtn.textContent = sub === 'Alles' ? 'Alle ' + cat.toLowerCase() : sub;
                subBtn.setAttribute('aria-pressed', String(sub === selectedSub));
                subBtn.addEventListener('click', () => {
                  activeSubcategories.set(cat, sub);
                  render();
                });
                subBar.appendChild(subBtn);
              }
              panel.appendChild(subBar);
            }

            const visibleSubs = (query || selectedSub === 'Alles')
              ? Array.from(subGroups.entries())
              : [[selectedSub, subGroups.get(selectedSub)]];

            for (const [subName, subApps] of visibleSubs) {
              const wrap = document.createElement('div');
              wrap.className = 'subgroup';
              const h3 = document.createElement('h3');
              h3.textContent = subName + ' · ' + subApps.length;
              const grid = document.createElement('div');
              grid.className = 'grid';
              for (const app of subApps) grid.appendChild(createCard(app));
              wrap.append(h3, grid);
              panel.appendChild(wrap);
            }
          } else {
            const grid = document.createElement('div');
            grid.className = 'grid';
            for (const app of apps) grid.appendChild(createCard(app));
            panel.appendChild(grid);
          }

          sec.appendChild(panel);
        }
        container.appendChild(sec);
      }
    }

    function renderTabs() {
      const cats = ['Alles', ...new Set(allApps.map(a => a.category))];
      const tabs = document.getElementById('tabs');
      tabs.replaceChildren();
      for (const cat of cats) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tab';
        btn.textContent = cat;
        btn.setAttribute('aria-pressed', String(cat === activeCategory));
        btn.addEventListener('click', () => {
          activeCategory = cat;
          if (cat === 'Alles') openAccordionCategory = undefined;
          renderTabs();
          render();
        });
        tabs.appendChild(btn);
      }
    }

    async function init() {
      try {
        const res = await fetch('./links.txt', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        allApps = parseLinksText(await res.text());
      } catch {
        allApps = parseLinksText(FALLBACK_TEXT);
      }
      renderTabs();
      render();
    }

    const searchInput = document.getElementById('search');
    searchInput.addEventListener('input', render);
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInput.focus();
      }
    });
    const hour = new Date().getHours();
    const greetingText = hour < 12 ? 'Goedemorgen' : hour < 18 ? 'Goedemiddag' : 'Goedenavond';
    document.getElementById('greeting').textContent = greetingText + ', welkom op de startpagina';
    init();
  </script>
</body>
</html>
`;
}

/**
 * Triggers a clean browser file download with automatic ObjectURL cleanup.
 */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

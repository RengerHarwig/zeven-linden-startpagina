import { Download, FileCode2 } from 'lucide-react';

interface HostingTabProps {
  onDownloadTxt: () => void;
  onDownloadStandaloneHtml: () => void;
}

export function HostingTab({ onDownloadTxt, onDownloadStandaloneHtml }: HostingTabProps) {
  return (
    <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300">
      <div className="space-y-2">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Onderhoud via GitHub of eigen webserver
        </h3>
        <p>
          Alle links staan in één plat tekstbestand (
          <code className="font-mono text-xs text-slate-900 dark:text-slate-100">
            public/links.txt
          </code>
          ) en alle iconen in één map (
          <code className="font-mono text-xs text-slate-900 dark:text-slate-100">
            public/logos/
          </code>
          ).
        </p>
      </div>

      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 dark:border-slate-800 dark:bg-[#0B1117] dark:text-slate-200">
{`start/
├── index.html          # Startpagina (laadt links.txt automatisch)
├── links.txt           # Tekstbestand met categorieën en app-links
└── logos/              # Map met .svg, .png of .webp logo's
    ├── somtoday.svg
    ├── classroom.svg
    └── zeven-linden.png`}
      </pre>

      <ol className="list-decimal space-y-2 pl-5">
        <li>
          Bewerk <code className="font-mono text-xs">public/links.txt</code> rechtstreeks op
          GitHub of upload een nieuw bestand via dit scherm en download het resultaat.
        </li>
        <li>
          Plaats nieuwe logo&apos;s (SVG, PNG of WebP) in de map{' '}
          <code className="font-mono text-xs">public/logos/</code> met exact dezelfde bestandsnaam
          als in <code className="font-mono text-xs">links.txt</code>.
        </li>
        <li>
          Wil je de pagina zonder build-stap hosten op{' '}
          <code className="font-mono text-xs">portal.zeven-linden.nl/start/</code> of GitHub
          Pages? Download hieronder de losse HTML-versie en plaats die naast{' '}
          <code className="font-mono text-xs">links.txt</code> en{' '}
          <code className="font-mono text-xs">logos/</code>.
        </li>
      </ol>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0B1117] dark:text-slate-300">
        <p className="font-semibold text-slate-900 dark:text-slate-100">
          Wat ondersteunt de losse HTML-export?
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>
            <strong>Wel inbegrepen:</strong> automatisch inlezen van{' '}
            <code className="font-mono">./links.txt</code> (met fallback), lokale logo&apos;s uit{' '}
            <code className="font-mono">./logos/</code> en{' '}
            <code className="font-mono">https://</code>-logo-URL&apos;s, monogram-fallback, zoeken
            (incl. <code className="font-mono">/</code>-sneltoets), categoriefilters, automatische
            lichte/donkere modus (<code className="font-mono">prefers-color-scheme</code>) en
            dezelfde strenge URL-validatie.
          </li>
          <li>
            <strong>Alleen in de volledige versie:</strong> het ingebouwde beheerpaneel,
            persoonlijke favorieten en de handmatige themaschakelaar.
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="button"
          onClick={onDownloadTxt}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          <span>Download links.txt</span>
        </button>
        <button
          type="button"
          onClick={onDownloadStandaloneHtml}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <FileCode2 aria-hidden="true" className="h-4 w-4" />
          <span>Download losse HTML-pagina</span>
        </button>
      </div>
    </div>
  );
}

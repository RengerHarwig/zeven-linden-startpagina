import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';
import { buildFavoritesSyncUrl, createQrSvgData } from '../lib/favoritesSync';

interface FavoritesSyncModalProps {
  isOpen: boolean;
  favoriteIds: string[];
  onClose: () => void;
}

export function FavoritesSyncModal({
  isOpen,
  favoriteIds,
  onClose,
}: FavoritesSyncModalProps) {
  const [copied, setCopied] = useState(false);
  const [inAddressBar, setInAddressBar] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const syncUrl = useMemo(
    () => (isOpen ? buildFavoritesSyncUrl(favoriteIds) : ''),
    [isOpen, favoriteIds],
  );

  const qrData = useMemo(
    () => (syncUrl ? createQrSvgData(syncUrl) : null),
    [syncUrl],
  );

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setInAddressBar(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!syncUrl) return;
    try {
      await navigator.clipboard.writeText(syncUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      inputRef.current?.select();
    }
  };

  const handleSetAddressBar = () => {
    if (!syncUrl) return;
    try {
      const parsed = new URL(syncUrl);
      window.history.replaceState(null, '', `${parsed.pathname}${parsed.search}`);
      setInAddressBar(true);
    } catch {
      inputRef.current?.select();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-modal-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131B24]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="sync-modal-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              Favorieten synchroniseren
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Gebruik deze link of QR-code om je {favoriteIds.length}{' '}
              {favoriteIds.length === 1 ? 'favoriet' : 'favorieten'} mee te nemen naar een ander apparaat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluit venster"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        {qrData && (
          <div className="mt-5 flex flex-col items-center">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700">
              <svg
                role="img"
                aria-label="QR-code met jouw persoonlijke favorietenlink"
                viewBox={`0 0 ${qrData.size} ${qrData.size}`}
                className="h-44 w-44 text-slate-950"
                shapeRendering="crispEdges"
              >
                <rect width={qrData.size} height={qrData.size} fill="#ffffff" />
                <path d={qrData.path} fill="currentColor" />
              </svg>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Scan met de camera van je telefoon of tablet
            </p>
          </div>
        )}

        <div className="mt-5">
          <label
            htmlFor="favorites-sync-url"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Persoonlijke bladwijzerlink</span>
          </label>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="favorites-sync-url"
              type="text"
              readOnly
              value={syncUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-mono text-slate-700 focus-visible:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {copied ? (
                <>
                  <Check aria-hidden="true" className="h-4 w-4" />
                  <span>Gekopieerd</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-4 w-4" />
                  <span>Kopieer</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
          {inAddressBar ? (
            <p className="font-medium text-emerald-800 dark:text-emerald-300">
              De persoonlijke link staat nu in de adresbalk. Druk op Ctrl+D (of Cmd+D op Mac) om hem op te slaan als Chrome-bladwijzer.
            </p>
          ) : (
            <>
              <p>
                Wil je dat Chrome je favorieten automatisch synchroniseert via je schoolaccount? Zet de link in de adresbalk en sla hem op als bladwijzer.
              </p>
              <button
                type="button"
                onClick={handleSetAddressBar}
                className="mt-2 font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Zet link in adresbalk voor bladwijzer
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

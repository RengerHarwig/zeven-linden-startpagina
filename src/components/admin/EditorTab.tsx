import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, FolderUp, ImagePlus } from 'lucide-react';
import {
  MAX_LINKS_FILE_BYTES,
  MAX_LOGO_FILE_BYTES,
  MAX_LOGO_FILES,
  type ParseWarning,
} from '../../lib/linksParser';

export interface AdminFeedback {
  type: 'success' | 'error';
  text: string;
}

interface EditorTabProps {
  rawText: string;
  warnings: ParseWarning[];
  customLogoNames: string[];
  onUpdateText: (nextText: string) => void;
  onUploadLogos: (files: File[]) => void;
  onFeedback: (feedback: AdminFeedback) => void;
}

const DEBOUNCE_MS = 250;

export function EditorTab({
  rawText,
  warnings,
  customLogoNames,
  onUpdateText,
  onUploadLogos,
  onFeedback,
}: EditorTabProps) {
  const [localText, setLocalText] = useState(rawText);
  const timerRef = useRef<number | null>(null);
  const latestLocalRef = useRef(localText);
  const latestCommittedRef = useRef(rawText);
  const onUpdateRef = useRef(onUpdateText);

  latestLocalRef.current = localText;
  latestCommittedRef.current = rawText;
  onUpdateRef.current = onUpdateText;

  // Sync local buffer when rawText changes externally (upload, add, reset)
  useEffect(() => {
    if (rawText !== latestLocalRef.current) {
      setLocalText(rawText);
    }
  }, [rawText]);

  // Flush any pending buffered edit on unmount so switching tabs never drops input
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (latestLocalRef.current !== latestCommittedRef.current) {
        onUpdateRef.current(latestLocalRef.current);
      }
    };
  }, []);

  const flushPendingEdit = (value: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (value !== latestCommittedRef.current) {
      onUpdateText(value);
    }
  };

  const handleTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    setLocalText(nextValue);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onUpdateRef.current(nextValue);
    }, DEBOUNCE_MS);
  };

  const handleTextFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_LINKS_FILE_BYTES) {
      onFeedback({
        type: 'error',
        text: `Bestand "${file.name}" is te groot (maximaal ${MAX_LINKS_FILE_BYTES / 1024} KB).`,
      });
      event.target.value = '';
      return;
    }

    try {
      const content = await file.text();
      setLocalText(content);
      flushPendingEdit(content);
      onFeedback({ type: 'success', text: `Bestand "${file.name}" ingelezen.` });
    } catch {
      onFeedback({ type: 'error', text: 'Kon het tekstbestand niet lezen.' });
    } finally {
      event.target.value = '';
    }
  };

  const handleLogoFilesUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const selected = Array.from(fileList);
    const overLimitCount = Math.max(0, selected.length - MAX_LOGO_FILES);
    const candidates = selected.slice(0, MAX_LOGO_FILES);

    const validFiles: File[] = [];
    let tooLargeCount = 0;
    let invalidTypeCount = 0;

    for (const file of candidates) {
      const isImage =
        file.type.startsWith('image/') || file.name.toLowerCase().endsWith('.svg');
      if (!isImage) {
        invalidTypeCount += 1;
        continue;
      }
      if (file.size > MAX_LOGO_FILE_BYTES) {
        tooLargeCount += 1;
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      onUploadLogos(validFiles);
    }

    const issues: string[] = [];
    if (overLimitCount > 0) {
      issues.push(`maximaal ${MAX_LOGO_FILES} bestanden tegelijk (${overLimitCount} overgeslagen)`);
    }
    if (tooLargeCount > 0) {
      issues.push(`${tooLargeCount} groter dan ${MAX_LOGO_FILE_BYTES / (1024 * 1024)} MB`);
    }
    if (invalidTypeCount > 0) {
      issues.push(`${invalidTypeCount} geen ondersteund afbeeldingsbestand`);
    }

    if (validFiles.length === 0) {
      onFeedback({ type: 'error', text: `Geen logo's geladen: ${issues.join('; ')}.` });
    } else if (issues.length > 0) {
      onFeedback({
        type: 'error',
        text: `${validFiles.length} logo('s) geladen; overgeslagen: ${issues.join('; ')}.`,
      });
    } else {
      onFeedback({
        type: 'success',
        text: `${validFiles.length} logo-bestand(en) geladen voor voorbeeldweergave.`,
      });
    }

    event.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-emerald-600/60 hover:bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-emerald-500/60">
          <FolderUp
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
          />
          <span className="min-w-0">
            <span className="block truncate">Upload links.txt</span>
            <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
              .txt of .csv (max. {MAX_LINKS_FILE_BYTES / 1024} KB)
            </span>
          </span>
          <input
            type="file"
            accept=".txt,.csv,text/plain"
            onChange={handleTextFileUpload}
            className="sr-only"
          />
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-emerald-600/60 hover:bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-emerald-500/60">
          <ImagePlus
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
          />
          <span className="min-w-0">
            <span className="block truncate">Upload logo-bestanden</span>
            <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
              Max. {MAX_LOGO_FILES} bestanden (2 MB/stuk)
            </span>
          </span>
          <input
            type="file"
            accept=".svg,.png,.webp,.jpg,.jpeg,image/*"
            multiple
            onChange={handleLogoFilesUpload}
            className="sr-only"
          />
        </label>
      </div>

      {customLogoNames.length > 0 && (
        <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <p className="font-medium text-slate-900 dark:text-slate-100">
            Lokaal geladen logo&apos;s ({customLogoNames.length})
          </p>
          <p className="mt-1 font-mono break-all text-slate-500 dark:text-slate-400">
            {customLogoNames.join(' · ')}
          </p>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="links-txt-editor"
            className="text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Inhoud van <span className="font-mono">links.txt</span>
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Naam | URL | logo.svg | Omschrijving
          </span>
        </div>
        <textarea
          id="links-txt-editor"
          value={localText}
          onChange={handleTextareaChange}
          onBlur={() => flushPendingEdit(localText)}
          rows={16}
          spellCheck={false}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-6 text-slate-900 focus-visible:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700/30 dark:border-slate-800 dark:bg-[#0B1117] dark:text-slate-100"
        />
      </div>

      {warnings.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Controleer {warnings.length} regel(s) in het tekstbestand</span>
          </div>
          <ul className="mt-2 space-y-1">
            {warnings.slice(0, 6).map((warning) => (
              <li key={`${warning.line}-${warning.message}`}>
                Regel {warning.line}: {warning.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

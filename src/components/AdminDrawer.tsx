import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Download, RotateCcw, X } from 'lucide-react';
import type { ParseWarning } from '../lib/linksParser';
import { buildStandaloneHtml, downloadTextFile } from '../lib/standaloneExport';
import { AddAppTab } from './admin/AddAppTab';
import { EditorTab, type AdminFeedback } from './admin/EditorTab';
import { HostingTab } from './admin/HostingTab';

interface AdminDrawerProps {
  isOpen: boolean;
  rawText: string;
  warnings: ParseWarning[];
  categories: string[];
  hasCustomDraft: boolean;
  customLogoNames: string[];
  onClose: () => void;
  onUpdateText: (nextText: string) => void;
  onUploadLogos: (files: File[]) => void;
  onResetToDefault: () => void;
}

type AdminTab = 'editor' | 'add' | 'hosting';

const ADMIN_TABS: readonly [AdminTab, string][] = [
  ['editor', 'Tekstbestand & Logo’s'],
  ['add', 'App toevoegen'],
  ['hosting', 'GitHub & HTML'],
];

export function AdminDrawer({
  isOpen,
  rawText,
  warnings,
  categories,
  hasCustomDraft,
  customLogoNames,
  onClose,
  onUpdateText,
  onUploadLogos,
  onResetToDefault,
}: AdminDrawerProps) {
  const titleId = useId();
  const tabsId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<AdminTab, HTMLButtonElement | null>>({
    editor: null,
    add: null,
    hosting: null,
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('editor');
  const [feedback, setFeedback] = useState<AdminFeedback | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!dialog.open) {
      dialog.showModal();
    }
    closeButtonRef.current?.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % ADMIN_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + ADMIN_TABS.length) % ADMIN_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ADMIN_TABS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const [nextTab] = ADMIN_TABS[nextIndex];
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const handleDownloadTxt = () => {
    downloadTextFile('links.txt', rawText, 'text/plain;charset=utf-8');
    setFeedback({
      type: 'success',
      text: 'links.txt gedownload — upload dit naar public/links.txt op GitHub.',
    });
  };

  const handleDownloadStandaloneHtml = () => {
    downloadTextFile('index.html', buildStandaloneHtml(rawText), 'text/html;charset=utf-8');
    setFeedback({
      type: 'success',
      text: 'Losse index.html gedownload (laadt automatisch ./links.txt en ./logos/).',
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="fixed inset-0 z-50 m-0 ml-auto h-dvh max-h-dvh w-full max-w-2xl border-0 bg-transparent p-0 text-slate-900 backdrop:bg-slate-950/50 backdrop:backdrop-blur-xs dark:text-slate-100"
    >
      <div className="flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0F1620]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 id={titleId} className="font-display text-lg font-semibold">
              Links en logo&apos;s beheren
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload een tekstbestand, voeg logo&apos;s toe of exporteer voor GitHub.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Sluit beheerpaneel"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 px-6 py-3 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Beheeronderdelen"
            className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            {ADMIN_TABS.map(([tabKey, label], index) => {
              const isSelected = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  ref={(element) => {
                    tabRefs.current[tabKey] = element;
                  }}
                  id={`${tabsId}-tab-${tabKey}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${tabsId}-panel-${tabKey}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTab(tabKey)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Sluit melding"
                className={
                  feedback.type === 'error'
                    ? 'text-rose-700 hover:text-rose-950 dark:text-rose-300'
                    : 'text-emerald-700 hover:text-emerald-950 dark:text-emerald-300'
                }
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}

          <div
            role="tabpanel"
            id={`${tabsId}-panel-${activeTab}`}
            aria-labelledby={`${tabsId}-tab-${activeTab}`}
            tabIndex={0}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          >
            {activeTab === 'editor' && (
              <EditorTab
                rawText={rawText}
                warnings={warnings}
                customLogoNames={customLogoNames}
                onUpdateText={onUpdateText}
                onUploadLogos={onUploadLogos}
                onFeedback={setFeedback}
              />
            )}

            {activeTab === 'add' && (
              <AddAppTab
                rawText={rawText}
                categories={categories}
                onUpdateText={onUpdateText}
                onAdded={(nextFeedback) => {
                  setFeedback(nextFeedback);
                  setActiveTab('editor');
                }}
              />
            )}

            {activeTab === 'hosting' && (
              <HostingTab
                onDownloadTxt={handleDownloadTxt}
                onDownloadStandaloneHtml={handleDownloadStandaloneHtml}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            {hasCustomDraft && (
              <button
                type="button"
                onClick={() => {
                  onResetToDefault();
                  setFeedback({
                    type: 'success',
                    text: 'Standaard links.txt van de server hersteld.',
                  });
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 whitespace-nowrap transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Herstel standaard</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Download aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Download links.txt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Klaar
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

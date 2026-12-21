import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import {
  appendAppToLinksText,
  DEFAULT_CATEGORY,
  sanitizeAppName,
  sanitizeHttpUrl,
  sanitizeLogoRef,
  sanitizeTextField,
} from '../../lib/linksParser';
import type { AdminFeedback } from './EditorTab';

interface AddAppTabProps {
  rawText: string;
  categories: string[];
  onUpdateText: (nextText: string) => void;
  onAdded: (feedback: AdminFeedback) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700/30 dark:border-slate-800 dark:bg-[#0B1117] dark:text-slate-100';

export function AddAppTab({ rawText, categories, onUpdateText, onAdded }: AddAppTabProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [logo, setLogo] = useState('');
  const [category, setCategory] = useState(categories[0] ?? 'School & Rooster');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !category) {
      setCategory(categories[0]);
    }
  }, [categories, category]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    const cleanName = sanitizeAppName(name);
    const safeUrl = sanitizeHttpUrl(url);
    const cleanLogo = sanitizeLogoRef(logo);
    const cleanCategory = sanitizeTextField(category) || DEFAULT_CATEGORY;
    const cleanDescription = sanitizeTextField(description);

    if (!cleanName) {
      setFormError('Vul een geldige app-naam in.');
      return;
    }

    if (!safeUrl) {
      setFormError('Vul een geldige https:// URL in.');
      return;
    }

    if (logo.trim() && !cleanLogo) {
      setFormError('Gebruik alleen een veilige bestandsnaam (bijv. app.svg) of https:// URL.');
      return;
    }

    const updatedText = appendAppToLinksText(rawText, {
      name: cleanName,
      url: safeUrl,
      logo: cleanLogo,
      category: cleanCategory,
      description: cleanDescription,
    });

    onUpdateText(updatedText);
    setName('');
    setUrl('');
    setLogo('');
    setDescription('');
    onAdded({ type: 'success', text: `"${cleanName}" toegevoegd onder [${cleanCategory}].` });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="app-name-input"
          className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Naam van de app
        </label>
        <input
          id="app-name-input"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Bijv. Somtoday"
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="app-url-input"
          className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Website / PWA-link
        </label>
        <input
          id="app-url-input"
          type="url"
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://somtoday.nl"
          className={`${INPUT_CLASS} font-mono`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="app-category-input"
            className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Categorie
          </label>
          <input
            id="app-category-input"
            type="text"
            list="existing-categories"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="School & Rooster"
            className={INPUT_CLASS}
          />
          <datalist id="existing-categories">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor="app-logo-input"
            className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Logo-bestand in /logos/
          </label>
          <input
            id="app-logo-input"
            type="text"
            value={logo}
            onChange={(event) => setLogo(event.target.value)}
            placeholder="somtoday.svg (optioneel)"
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="app-desc-input"
          className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Korte omschrijving (optioneel)
        </label>
        <input
          id="app-desc-input"
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Rooster, cijfers en huiswerk"
          className={INPUT_CLASS}
        />
      </div>

      <button
        type="submit"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
        <span>App toevoegen aan links.txt</span>
      </button>
    </form>
  );
}

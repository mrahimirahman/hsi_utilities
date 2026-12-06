import { Injectable, computed, signal } from '@angular/core';
import { DICTIONARY } from './dict';
import { Lang } from './i18n.types';

const STORAGE_KEY = 'hsi.lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(I18nService.loadLang());

  /** Intl locale for dates/numbers shown to the user (never for values sent to the API). */
  readonly locale = computed(() => (this.lang() === 'ms' ? 'ms-MY' : 'en-GB'));

  constructor() {
    document.documentElement.lang = this.lang();
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Storage blocked: the choice still applies for this page load.
    }
  }

  toggle(): void {
    this.setLang(this.lang() === 'ms' ? 'en' : 'ms');
  }

  /** Translate a key; `{name}` placeholders are replaced from params. Unknown keys render as the key. */
  t(key: string, params?: Record<string, string | number | null | undefined>): string {
    const entry = DICTIONARY[key];
    if (!entry) {
      console.warn(`[i18n] missing key: ${key}`);
      return key;
    }
    let text = entry[this.lang()];
    if (params) {
      for (const name of Object.keys(params)) {
        text = text.split(`{${name}}`).join(String(params[name] ?? ''));
      }
    }
    return text;
  }

  private static loadLang(): Lang {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ms' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore: fall back to the default.
    }
    return 'ms';
  }
}

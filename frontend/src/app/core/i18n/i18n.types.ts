export type Lang = 'ms' | 'en';

/** One UI string in both languages. `{name}` placeholders are filled by I18nService.t(). */
export interface Translation {
  ms: string;
  en: string;
}

export type Dictionary = Record<string, Translation>;

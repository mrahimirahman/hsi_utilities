import { Component } from '@angular/core';
import { I18nService } from './i18n.service';
import { Lang } from './i18n.types';

@Component({
  selector: 'app-language-toggle',
  standalone: true,
  template: `
    <div class="lang-toggle" role="group" aria-label="Bahasa / Language">
      @for (option of options; track option.lang) {
        <button type="button"
                [class.active]="i18n.lang() === option.lang"
                [attr.aria-pressed]="i18n.lang() === option.lang"
                [attr.title]="option.title"
                (click)="i18n.setLang(option.lang)">{{ option.label }}</button>
      }
    </div>
  `,
  styles: [`
    .lang-toggle {
      display: inline-flex;
      border: 1px solid var(--border, #d0d5dd);
      border-radius: 999px;
      overflow: hidden;
      background: var(--surface, #fff);
      flex-shrink: 0;
    }
    button {
      border: 0;
      background: transparent;
      padding: 4px 10px;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted, #667085);
      cursor: pointer;
      line-height: 1.4;
    }
    button.active {
      background: var(--primary, #0b5cad);
      color: #fff;
    }
    button:focus-visible {
      outline: 2px solid var(--primary, #0b5cad);
      outline-offset: -2px;
    }
  `]
})
export class LanguageToggleComponent {
  readonly options: { lang: Lang; label: string; title: string }[] = [
    { lang: 'ms', label: 'BM', title: 'Bahasa Melayu' },
    { lang: 'en', label: 'EN', title: 'English' }
  ];

  constructor(readonly i18n: I18nService) {}
}

import { Pipe, PipeTransform } from '@angular/core';
import { I18nService } from './i18n.service';

/** `{{ 'layout.logout' | t }}` or `{{ 'x.count' | t: { n: total } }}`. Impure so it follows the language signal. */
@Pipe({ name: 't', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  constructor(private readonly i18n: I18nService) {}

  transform(key: string | null | undefined, params?: Record<string, string | number | null | undefined>): string {
    return key ? this.i18n.t(key, params) : '';
  }
}

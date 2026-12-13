import { Injectable } from '@angular/core';
import { TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';

import en from '../../../assets/i18n/en.json';
import mr from '../../../assets/i18n/mr.json';

@Injectable({ providedIn: 'root' })
export class TranslocoJsonLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Record<string, unknown>> {
    return of(lang === 'mr' ? mr : en);
  }
}

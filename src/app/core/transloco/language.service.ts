import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

import en from '../../../assets/i18n/en.json';
import mr from '../../../assets/i18n/mr.json';

export type AppLanguage = 'en' | 'mr';

const LANGUAGE_KEY = 'varmala-language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transloco = inject(TranslocoService);

  readonly language = signal<AppLanguage>(this.initialLanguage());

  constructor() {
    this.transloco.setActiveLang(this.language());
    this.updateDocumentLanguage(this.language());
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
    this.transloco.setActiveLang(language);
    this.updateDocumentLanguage(language);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(LANGUAGE_KEY, language);
    }
  }

  translate(key: string): string {
    const translated = this.transloco.translate(key);
    if (translated !== key) {
      return translated;
    }

    const translations = this.language() === 'mr' ? mr : en;
    return this.getNestedValue(translations, key) ?? key;
  }

  private initialLanguage(): AppLanguage {
    if (!isPlatformBrowser(this.platformId)) {
      return 'en';
    }
    const stored = localStorage.getItem(LANGUAGE_KEY);
    return stored === 'mr' ? 'mr' : 'en';
  }

  private updateDocumentLanguage(language: AppLanguage): void {
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.lang = language;
    }
  }

  private getNestedValue(
    translations: Record<string, unknown>,
    key: string,
  ): string | undefined {
    let value: unknown = translations;
    for (const segment of key.split('.')) {
      if (
        typeof value !== 'object' ||
        value === null ||
        !(segment in value)
      ) {
        return undefined;
      }
      value = (value as Record<string, unknown>)[segment];
    }
    return typeof value === 'string' ? value : undefined;
  }
}

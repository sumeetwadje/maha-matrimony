import { TestBed } from '@angular/core/testing';
import { provideTransloco } from '@jsverse/transloco';

import { LanguageService } from './language.service';
import { TranslocoJsonLoader } from './transloco.loader';

describe('LanguageService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';

    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: {
            availableLangs: ['en', 'mr'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
            prodMode: true,
          },
          loader: TranslocoJsonLoader,
        }),
      ],
    });
  });

  it('switches translations and persists the selected language', () => {
    const service = TestBed.inject(LanguageService);
    const warnSpy = spyOn(console, 'warn');

    expect(service.translate('home.home')).toBe('Home');

    service.setLanguage('mr');

    expect(service.language()).toBe('mr');
    expect(service.translate('home.home')).toBe('मुख्यपृष्ठ');
    expect(document.documentElement.lang).toBe('mr');
    expect(localStorage.getItem('varmala-language')).toBe('mr');
    expect(warnSpy).not.toHaveBeenCalled();
  });
});

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent {
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;

  t(key: string): string {
    return this.languageService.translate(`about.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
  }
}

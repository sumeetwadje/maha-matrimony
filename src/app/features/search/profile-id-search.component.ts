import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProfileService } from '../../core/services/profile.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

@Component({
  selector: 'app-profile-id-search',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './profile-id-search.component.html',
  styleUrl: './profile-id-search.component.scss',
})
export class ProfileIdSearchComponent {
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly profileId = signal('');
  readonly searching = signal(false);
  readonly errorMessage = signal('');

  setProfileId(value: string): void {
    this.profileId.set(value.trim());
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  t(key: string): string {
    return this.languageService.translate(`publicSearch.${key}`);
  }

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
  }

  async search(): Promise<void> {
    const profileId = this.profileId().trim();
    if (!profileId) {
      this.errorMessage.set(this.t('enterProfileId'));
      return;
    }
    this.searching.set(true);
    this.errorMessage.set('');
    try {
      const profile = await this.profileService.getPublicProfileByCode(profileId);
      if (!profile) {
        this.errorMessage.set(this.t('profileNotFound'));
        return;
      }
      await this.router.navigate(['/profiles', profile.id], {
        state: { profileId: profile.id },
      });
    } finally {
      this.searching.set(false);
    }
  }
}

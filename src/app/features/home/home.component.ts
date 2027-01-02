import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MemberProfile } from '../../core/models/profile.models';
import { ProfileService } from '../../core/services/profile.service';

import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type TranslationKey =
  | 'home'
  | 'findBride'
  | 'findGroom'
  | 'about'
  | 'howItWorks'
  | 'login'
  | 'register'
  | 'heroEyebrow'
  | 'heroTitle'
  | 'heroText'
  | 'lookingFor'
  | 'bride'
  | 'groom'
  | 'ageRange'
  | 'to'
  | 'location'
  | 'locationPlaceholder'
  | 'searchMatches'
  | 'trustedProfiles'
  | 'privateSecure'
  | 'communityEyebrow'
  | 'communityTitle'
  | 'communityText'
  | 'maharashtra'
  | 'maharashtraText'
  | 'acrossIndia'
  | 'acrossIndiaText'
  | 'nri'
  | 'nriText'
  | 'family'
  | 'familyText'
  | 'featuredEyebrow'
  | 'featuredTitle'
  | 'featuredText'
  | 'verified'
  | 'viewProfile'
  | 'whyEyebrow'
  | 'whyTitle'
  | 'whyText'
  | 'verification'
  | 'verificationText'
  | 'privacy'
  | 'privacyText'
  | 'familyFriendly'
  | 'familyFriendlyText'
  | 'ctaEyebrow'
  | 'ctaTitle'
  | 'ctaText'
  | 'createProfile'
  | 'footerText'
  | 'privacyPolicy'
  | 'terms'
  | 'contact'
  | 'copyright'
  | 'searchReady';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly fb = new FormBuilder();
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);
  private readonly profileService = inject(ProfileService);

  readonly language = this.languageService.language;
  readonly searchMessage = signal('');
  readonly mobileMenuOpen = signal(false);
  readonly profiles = signal<MemberProfile[]>([]);

  readonly searchForm = this.fb.nonNullable.group({
    lookingFor: ['bride', Validators.required],
    minAge: [25, Validators.required],
    maxAge: [32, Validators.required],
    location: [''],
  });

  constructor() {
    void this.loadFeaturedProfiles();
  }

  private async loadFeaturedProfiles(): Promise<void> {
    try {
      const profiles = await this.profileService.getPublicProfilesFromApi({});
      this.profiles.set(
        profiles
          .sort((a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
          )
          .slice(0, 3),
      );
    } catch {
      this.profiles.set([]);
    }
  }

  t(key: TranslationKey): string {
    return this.languageService.translate(`home.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
  }

  openProfile(profileId: string): void {
    void this.router.navigateByUrl(`/profiles/${profileId}`);
  }

  submitSearch(): void {
    this.searchForm.markAllAsTouched();
    if (this.searchForm.valid) {
      const value = this.searchForm.getRawValue();
      const route =
        value.lookingFor === 'bride' ? '/find-bride' : '/find-groom';
      void this.router.navigate([route], {
        queryParams: {
          minAge: value.minAge,
          maxAge: value.maxAge,
          location: value.location,
        },
      });
    }
  }
}

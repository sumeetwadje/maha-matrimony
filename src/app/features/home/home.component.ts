import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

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

interface FeaturedProfile {
  name: string;
  age: number;
  location: string;
  profession: string;
  image: string;
}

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

  readonly language = this.languageService.language;
  readonly searchMessage = signal('');
  readonly mobileMenuOpen = signal(false);

  readonly searchForm = this.fb.nonNullable.group({
    lookingFor: ['bride', Validators.required],
    minAge: [25, Validators.required],
    maxAge: [32, Validators.required],
    location: ['', Validators.required],
  });

  readonly profiles: FeaturedProfile[] = [
    {
      name: 'Prajakta',
      age: 29,
      location: 'Pune, Maharashtra',
      profession: 'Architect',
      image:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Sanket',
      age: 31,
      location: 'Mumbai, Maharashtra',
      profession: 'Entrepreneur',
      image:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Ananya',
      age: 28,
      location: 'Nagpur, Maharashtra',
      profession: 'Doctor',
      image:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85',
    },
  ];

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

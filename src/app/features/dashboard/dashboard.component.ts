import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ProfileService } from '../../core/services/profile.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type TranslationKey =
  | 'dashboard'
  | 'searchProfiles'
  | 'recommendedMatches'
  | 'shortlisted'
  | 'interests'
  | 'messages'
  | 'membership'
  | 'settings'
  | 'notifications'
  | 'logout'
  | 'welcome'
  | 'welcomeText'
  | 'completeProfile'
  | 'completeProfileText'
  | 'completeNow'
  | 'profileStrength'
  | 'profileStrengthText'
  | 'today'
  | 'newMatches'
  | 'interestsReceived'
  | 'profileViews'
  | 'recommendedForYou'
  | 'recommendedText'
  | 'viewAll'
  | 'verified'
  | 'viewProfile'
  | 'shortlist'
  | 'expressInterest'
  | 'quickActions'
  | 'searchMatches'
  | 'searchMatchesText'
  | 'updateProfile'
  | 'updateProfileText'
  | 'upgradePlan'
  | 'upgradePlanText'
  | 'activity'
  | 'newInterest'
  | 'profileViewed'
  | 'matchSuggestion'
  | 'hoursAgo'
  | 'daysAgo'
  | 'memberSince'
  | 'premiumMember'
  | 'freeMember';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly profileService = inject(ProfileService);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly mobileMenuOpen = signal(false);
  readonly profileStrength = 72;

  readonly matches = this.profileService
    .getRecommendedProfiles('Groom')
    .slice(0, 3);

  t(key: TranslationKey): string {
    return this.languageService.translate(`dashboard.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('varmala-auth');
      sessionStorage.removeItem('varmala-auth');
    }
    void this.router.navigate(['/auth/login']);
  }
}

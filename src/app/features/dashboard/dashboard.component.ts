import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Component,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ProfileService } from '../../core/services/profile.service';
import { MemberProfile } from '../../core/models/profile.models';
import { LoginService } from '../../core/auth/login.service';
import { API_BASE_URL } from '../../core/config/api.config';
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
  private readonly http = inject(HttpClient);
  private readonly loginService = inject(LoginService);

  readonly language = this.languageService.language;
  readonly mobileMenuOpen = signal(false);
  readonly profile = signal<RegisteredProfile | null>(null);
  readonly profileStrength = signal(72);
  readonly profileName = signal('Member');
  readonly memberSince = signal('');
  readonly profilePhotos = signal<string[]>([]);
  readonly publicMode = signal(false);
  readonly dashboardStats = signal({
    newMatches: 0,
    interestsReceived: 0,
    interestsSent: 0,
    shortlisted: 0,
    profileViews: 0,
  });
  readonly recentInterests = signal<RecentInterest[]>([]);
  readonly matches = signal<MemberProfile[]>([]);
  readonly dashboardLoading = signal(true);
  private readonly route = inject(ActivatedRoute);

readonly todayDate = signal(new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
  }),
);

  constructor() {
    void this.loadProfile();
    void this.loadDashboard();
    this.publicMode.set(this.route.snapshot.data['publicMode'] === true);
  }

  t(key: TranslationKey): string {
    return this.languageService.translate(`dashboard.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  async logout(): Promise<void> {
    if (isPlatformBrowser(this.platformId)) {
      try {
        await this.loginService.logout();
      } finally {
        localStorage.removeItem('varmala-auth');
        sessionStorage.removeItem('varmala-auth');
      }
    }
    void this.router.navigate(['/auth/login']);
  }

  private async loadProfile(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const profileId =
      sessionStorage.getItem('varmala-profile-id') ??
      localStorage.getItem('varmala-profile-id');

    try {
      const profile = profileId
        ? await firstValueFrom(
            this.http.get<RegisteredProfile>(
              `${API_BASE_URL}/profiles/${profileId}`,
            ),
          )
        : await this.loadProfileByUser();
      if (!profile) {
        return;
      }
      this.profile.set(profile);
      this.profileName.set(profile.name);
      this.profilePhotos.set(
        (profile.photos ?? []).map((photo) =>
          photo.startsWith('/uploads/')
            ? `${API_BASE_URL.replace(/\/api\/v1$/, '')}${photo}`
            : photo,
        ),
      );
      this.memberSince.set(
        new Date(profile.createdAt).toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        }),
      );
      this.profileStrength.set(this.calculateProfileStrength(profile));
    } catch {
      this.profile.set(null);
    }
  }

  private async loadDashboard(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.dashboardLoading.set(true);
    try {
      const profileId =
        sessionStorage.getItem('varmala-profile-id') ??
        localStorage.getItem('varmala-profile-id');
      const dashboardProfile = profileId
        ? await firstValueFrom(
            this.http.get<RegisteredProfile>(
              `${API_BASE_URL}/profiles/${profileId}`,
            ),
          )
        : await this.loadProfileByUser();
      const lookingFor =
        dashboardProfile?.gender === 'female' ? 'Groom' : 'Bride';
      const [stats, recommendations] = await Promise.all([
        firstValueFrom(
          this.http.get<DashboardStats>(
            `${API_BASE_URL}/member-actions/dashboard`,
          ),
        ),
        this.profileService.getRecommendations(lookingFor),
      ]);
      this.dashboardStats.set({
        newMatches: stats.newMatches,
        interestsReceived: stats.interestsReceived,
        interestsSent: stats.interestsSent,
        shortlisted: stats.shortlisted,
        profileViews: stats.profileViews,
      });
      this.recentInterests.set(stats.recentInterests ?? []);
      this.matches.set(recommendations.slice(0, 3));
    } catch {
      this.dashboardStats.set({
        newMatches: 0,
        interestsReceived: 0,
        interestsSent: 0,
        shortlisted: 0,
        profileViews: 0,
      });
      this.recentInterests.set([]);
      this.matches.set([]);
    } finally {
      this.dashboardLoading.set(false);
    }
  }

  private async loadProfileByUser(): Promise<RegisteredProfile | null> {
    const storedAuth =
      sessionStorage.getItem('varmala-auth') ??
      localStorage.getItem('varmala-auth');
    if (!storedAuth) {
      return null;
    }

    try {
      const auth = JSON.parse(storedAuth) as { memberId?: string };
      if (!auth.memberId) {
        return null;
      }
      return await firstValueFrom(
        this.http.get<RegisteredProfile>(
          `${API_BASE_URL}/profiles/by-user/${auth.memberId}`,
        ),
      );
    } catch {
      return null;
    }
  }

  private calculateProfileStrength(profile: RegisteredProfile): number {
    const requiredFields = [
      profile.name,
      profile.dateOfBirth,
      profile.gender,
      profile.maritalStatus,
      profile.communityId,
      profile.currentCity,
      profile.state,
      profile.qualification,
      profile.occupation,
      profile.familyType,
      profile.diet,
      profile.rashi,
    ];
    const preferenceFields = [
      profile.minAge,
      profile.maxAge,
      profile.expectedEducation,
      profile.expectedProfession,
      profile.preferredLocations,
      profile.partnerNotes,
    ];
    const completedRequired = requiredFields.filter((value) =>
      value !== null && value !== undefined && value !== '',
    ).length;
    const completedPreferences = preferenceFields.filter((value) =>
      value !== null && value !== undefined && value !== '',
    ).length;
    const hasPhotos = (profile.photos?.length ?? 0) > 0;
    const total = requiredFields.length + preferenceFields.length + 1;
    const completed =
      completedRequired + completedPreferences + (hasPhotos ? 1 : 0);
    return Math.round((completed / total) * 100);
  }
}

interface RegisteredProfile {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  communityId: string;
  currentCity: string;
  state: string;
  qualification: string;
  occupation: string;
  familyType: string | null;
  diet: string | null;
  rashi: string | null;
  minAge: number | null;
  maxAge: number | null;
  createdAt: string;
  photos?: string[];
  expectedEducation: string | null;
  expectedProfession: string | null;
  preferredLocations: string | null;
  partnerNotes: string | null;
}

interface DashboardStats {
  newMatches: number;
  interestsReceived: number;
  interestsSent: number;
  shortlisted: number;
  profileViews: number;
  recentInterests: RecentInterest[];
}

interface RecentInterest {
  id: string;
  profileId: string;
  name: string;
  createdAt: string;
}

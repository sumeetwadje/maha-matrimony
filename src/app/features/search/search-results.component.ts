import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

import {
  MemberProfile,
  ProfileSearchFilters,
} from '../../core/models/profile.models';
import { ProfileService } from '../../core/services/profile.service';
import { ProfileActionService } from '../../core/services/profile-action.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

interface SavedSearch {
  name: string;
  filters: ProfileSearchFilters;
}

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './search-results.component.html',
  styleUrl: './search-results.component.scss',
})
export class SearchResultsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly profileActions = inject(ProfileActionService);
  private readonly languageService = inject(LanguageService);
  private readonly router = inject(Router);

  readonly language = this.languageService.language;
  readonly filtersOpen = signal(false);
  readonly sortBy = signal<'compatibility' | 'age' | 'newest'>('compatibility');
  readonly profiles = signal<MemberProfile[]>([]);
  readonly page = signal(1);
  readonly pageSize = 6;
  readonly publicMode = signal(false);
  readonly savedSearches = signal<SavedSearch[]>([]);
  readonly saveMessage = signal('');

  readonly filterForm = this.fb.nonNullable.group({
    profileId: '',
    lookingFor: 'Groom' as 'Bride' | 'Groom',
    minAge: 25,
    maxAge: 35,
    location: '',
    education: '',
    profession: '',
    maritalStatus: '',
    heightMin: 150,
    heightMax: 190,
    surname: '',
    subCommunity: '',
    nativeVillage: '',
    district: '',
    taluka: '',
    annualIncome: '',
    familyType: '',
    diet: '',
    horoscope: '',
  });

  constructor() {
    const routeLookingFor =
      (this.route.snapshot.data['lookingFor'] as 'Bride' | 'Groom' | undefined) ??
      'Groom';
    const queryParams = this.route.snapshot.queryParamMap;
    this.publicMode.set(this.route.snapshot.data['publicMode'] === true);
    if (this.publicMode()) {
      this.filtersOpen.set(true);
    }
    this.filterForm.patchValue({
      profileId: queryParams.get('profileId') ?? '',
      lookingFor: routeLookingFor,
      minAge: Number(queryParams.get('minAge')) || 25,
      maxAge: Number(queryParams.get('maxAge')) || 35,
      location: queryParams.get('location') ?? '',
    });
    this.applyFilters();
    this.loadSavedSearches();
    void this.profileActions.loadStateFromApi();
  }

  get visibleProfiles(): MemberProfile[] {
    const sorted = [...this.profiles()].sort((a, b) => {
      if (this.sortBy() === 'age') {
        return a.age - b.age;
      }
      if (this.sortBy() === 'newest') {
        return b.id.localeCompare(a.id);
      }
      return b.compatibility - a.compatibility;
    });
    const start = (this.page() - 1) * this.pageSize;
    return sorted.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.profiles().length / this.pageSize));
  }

  async applyFilters(): Promise<void> {
    const value = this.filterForm.getRawValue() as ProfileSearchFilters;
    try {
      const profiles = this.publicMode()
        ? await this.profileService.getPublicProfilesFromApi(value)
        : await this.profileService.getProfilesFromApi(value);
      this.profiles.set(
        profiles.filter((profile) => !this.profileActions.isBlocked(profile.id)),
      );
    } catch {
      this.profiles.set([]);
    }
    this.page.set(1);
  }

  clearFilters(): void {
    const lookingFor = this.filterForm.controls.lookingFor.value;
    this.filterForm.reset({
      profileId: '',
      lookingFor,
      minAge: 25,
      maxAge: 35,
      location: '',
      education: '',
      profession: '',
      maritalStatus: '',
      heightMin: 150,
      heightMax: 190,
      surname: '',
      subCommunity: '',
      nativeVillage: '',
      district: '',
      taluka: '',
      annualIncome: '',
      familyType: '',
      diet: '',
      horoscope: '',
    });
    this.applyFilters();
  }

  get pageTitle(): string {
    return this.filterForm.controls.lookingFor.value === 'Bride'
      ? 'Find a bride'
      : 'Find a groom';
  }

  toggleFilters(): void {
    this.filtersOpen.update((open) => !open);
  }

  setSort(sort: 'compatibility' | 'age' | 'newest'): void {
    this.sortBy.set(sort);
  }

  openProfile(profileId: string): void {
    void this.router.navigateByUrl(`/profiles/${profileId}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  t(key: string): string {
    return this.languageService.translate(`publicSearch.${key}`);
  }

  closeHeaderMenu(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    document.querySelectorAll<HTMLDetailsElement>('details.header-search').forEach(
      (menu) => menu.removeAttribute('open'),
    );
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.page.set(page);
    }
  }

  toggleShortlist(profileId: string): void {
    this.profileActions.toggleShortlist(profileId);
  }

  isShortlisted(profileId: string): boolean {
    return this.profileActions.isShortlisted(profileId);
  }

  saveSearch(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const value = this.filterForm.getRawValue();
    const filters = this.filterForm.getRawValue() as ProfileSearchFilters;
    const name = [
      value.profileId ? `ID ${value.profileId}` : value.lookingFor,
      value.lookingFor,
      value.location || 'All locations',
      `${value.minAge}-${value.maxAge}`,
    ].join(' · ');
    const searches = [
      { name, filters },
      ...this.savedSearches(),
    ].slice(0, 5);
    this.savedSearches.set(searches);
    localStorage.setItem('varmala-saved-searches', JSON.stringify(searches));
    this.saveMessage.set('Search saved.');
  }

  applySavedSearch(search: SavedSearch): void {
    this.filterForm.patchValue(search.filters);
    this.applyFilters();
  }

  private loadSavedSearches(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const stored = localStorage.getItem('varmala-saved-searches');
      if (stored) {
        this.savedSearches.set(JSON.parse(stored) as SavedSearch[]);
      }
    } catch {
      this.savedSearches.set([]);
    }
  }
}

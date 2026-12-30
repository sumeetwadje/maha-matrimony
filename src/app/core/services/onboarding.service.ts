import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import {
  OnboardingApiContract,
  OnboardingDraft,
} from '../models/onboarding.models';
import { API_BASE_URL } from '../config/api.config';

const DRAFT_KEY = 'varmala-onboarding-draft';

@Injectable({ providedIn: 'root' })
export class OnboardingService implements OnboardingApiContract {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

  getDraft(): OnboardingDraft | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const storedDraft = localStorage.getItem(DRAFT_KEY);
    if (!storedDraft) {
      return null;
    }

    try {
      return JSON.parse(storedDraft) as OnboardingDraft;
    } catch {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }
  }

  async saveDraft(draft: OnboardingDraft): Promise<{ savedAt: string }> {
    const profileId = isPlatformBrowser(this.platformId)
      ? sessionStorage.getItem('varmala-profile-id')
      : null;
    if (!profileId) {
      throw new Error('PROFILE_ID_MISSING');
    }
    return firstValueFrom(
      this.http.put<{ savedAt: string }>(
        `${API_BASE_URL}/onboarding/draft/${profileId}`,
        draft,
      ),
    );
  }

  async getDraftFromServer(
    profileId: string,
  ): Promise<OnboardingDraft | null> {
    return firstValueFrom(
      this.http.get<OnboardingDraft | null>(
        `${API_BASE_URL}/onboarding/draft/${profileId}`,
      ),
    );
  }

  async uploadPhotos(
    profileId: string,
    photos: File[],
  ): Promise<{ photos: string[] }> {
    const formData = new FormData();
    photos.forEach((photo) => formData.append('photos', photo));
    return firstValueFrom(
      this.http.post<{ photos: string[] }>(
        `${API_BASE_URL}/onboarding/photos/${profileId}`,
        formData,
      ),
    );
  }

  async completeOnboarding(
    profileId: string,
    draft: OnboardingDraft,
  ): Promise<{ profileId: string }> {
    const response = await firstValueFrom(
      this.http.post<{ profileId: string }>(
        `${API_BASE_URL}/onboarding`,
        { profileId, ...draft },
      ),
    );
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(DRAFT_KEY);
    }
    return response;
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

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
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
    return { savedAt: new Date().toISOString() };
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

import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import {
  OnboardingApiContract,
  OnboardingDraft,
} from '../models/onboarding.models';

const DRAFT_KEY = 'varmala-onboarding-draft';

@Injectable({ providedIn: 'root' })
export class OnboardingService implements OnboardingApiContract {
  private readonly platformId = inject(PLATFORM_ID);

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
    draft: OnboardingDraft,
  ): Promise<{ profileId: string }> {
    await this.delay(650);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(DRAFT_KEY);
    }
    return { profileId: `VM-${Date.now().toString().slice(-8)}` };
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

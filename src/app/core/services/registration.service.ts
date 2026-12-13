import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import {
  CommunityOption,
  RegistrationApiContract,
  RegistrationDraft,
} from '../models/registration.models';

const DRAFT_KEY = 'varmala-registration-draft';

@Injectable({ providedIn: 'root' })
export class RegistrationService implements RegistrationApiContract {
  private readonly platformId = inject(PLATFORM_ID);

  readonly communities: CommunityOption[] = [
    { id: 'maratha', name: 'Maratha', nameMarathi: 'मराठा' },
  ];

  getDraft(): RegistrationDraft | null {
    if (!this.isBrowser()) {
      return null;
    }

    const storedDraft = window.localStorage.getItem(DRAFT_KEY);
    if (!storedDraft) {
      return null;
    }

    try {
      return JSON.parse(storedDraft) as RegistrationDraft;
    } catch {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
  }

  async sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }> {
    await this.delay(450);
    if (!/^([6-9]\d{9})$/.test(mobileNumber)) {
      throw new Error('INVALID_MOBILE');
    }
    return { expiresInSeconds: 300 };
  }

  async verifyOtp(
    mobileNumber: string,
    otp: string,
  ): Promise<{ verified: boolean }> {
    await this.delay(450);
    if (!mobileNumber || otp !== '123456') {
      throw new Error('INVALID_OTP');
    }
    return { verified: true };
  }

  async saveDraft(draft: RegistrationDraft): Promise<{ savedAt: string }> {
    if (this.isBrowser()) {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
    return { savedAt: new Date().toISOString() };
  }

  async submitRegistration(
    draft: RegistrationDraft,
  ): Promise<{ registrationId: string }> {
    await this.delay(650);
    if (this.isBrowser()) {
      window.localStorage.removeItem(DRAFT_KEY);
    }
    return { registrationId: `LG-${Date.now().toString().slice(-8)}` };
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

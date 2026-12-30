import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import {
  CommunityOption,
  RegistrationApiContract,
  RegistrationDraft,
} from '../models/registration.models';
import { API_BASE_URL } from '../config/api.config';

const DRAFT_KEY = 'varmala-registration-draft';

@Injectable({ providedIn: 'root' })
export class RegistrationService implements RegistrationApiContract {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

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
    return firstValueFrom(
      this.http.post<{ expiresInSeconds: number }>(
        `${API_BASE_URL}/auth/otp/send`,
        { mobileNumber },
      ),
    );
  }

  async verifyOtp(
    mobileNumber: string,
    otp: string,
  ): Promise<{ verified: boolean }> {
    return firstValueFrom(
      this.http.post<{ verified: boolean }>(
        `${API_BASE_URL}/auth/otp/verify`,
        { mobileNumber, otp },
      ),
    );
  }

  async saveDraft(draft: RegistrationDraft): Promise<{ savedAt: string }> {
    return firstValueFrom(
      this.http.put<{ savedAt: string }>(
        `${API_BASE_URL}/registrations/draft/${draft.account.mobileNumber}`,
        draft,
      ),
    );
  }

  async getDraftFromServer(
    mobileNumber: string,
  ): Promise<RegistrationDraft | null> {
    return firstValueFrom(
      this.http.get<RegistrationDraft | null>(
        `${API_BASE_URL}/registrations/draft/${mobileNumber}`,
      ),
    );
  }

  async submitRegistration(
    draft: RegistrationDraft,
  ): Promise<{
    registrationId: string;
    accessToken: string;
    memberId: string;
    role: 'member';
  }> {
    const response = await firstValueFrom(
      this.http.post<{
        registrationId: string;
        accessToken: string;
        memberId: string;
        role: 'member';
      }>(
        `${API_BASE_URL}/registrations`,
        draft,
      ),
    );
    if (this.isBrowser()) {
      window.localStorage.removeItem(DRAFT_KEY);
    }
    return response;
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

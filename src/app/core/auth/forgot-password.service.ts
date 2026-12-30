import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';

export interface ForgotPasswordApiContract {
  sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }>;
  verifyOtp(mobileNumber: string, otp: string): Promise<{ verified: boolean }>;
  resetPassword(
    mobileNumber: string,
    otp: string,
    password: string,
  ): Promise<{ reset: boolean }>;
}

@Injectable({ providedIn: 'root' })
export class ForgotPasswordService implements ForgotPasswordApiContract {
  private readonly http = inject(HttpClient);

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

  async resetPassword(
    mobileNumber: string,
    otp: string,
    password: string,
  ): Promise<{ reset: boolean }> {
    return firstValueFrom(
      this.http.post<{ reset: boolean }>(
        `${API_BASE_URL}/auth/password/reset`,
        { mobileNumber, otp, password },
      ),
    );
  }
}

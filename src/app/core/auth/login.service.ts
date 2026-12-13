import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';

export interface LoginRequest {
  mobileNumber: string;
  password?: string;
  otp?: string;
  rememberMe: boolean;
  accountType: 'member' | 'admin';
}

export interface LoginResponse {
  accessToken: string;
  memberId: string;
  role: 'member' | 'admin';
}

export interface LoginApiContract {
  login(request: LoginRequest): Promise<LoginResponse>;
  sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }>;
}

@Injectable({ providedIn: 'root' })
export class LoginService implements LoginApiContract {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

  async login(request: LoginRequest): Promise<LoginResponse> {
    const response =
      request.otp !== undefined
        ? await this.loginWithDemoOtp(request)
        : await firstValueFrom(
            this.http.post<LoginResponse>(
              `${API_BASE_URL}/auth/login`,
              {
                mobileNumber: request.mobileNumber,
                password: request.password,
                accountType: request.accountType,
              },
            ),
          );

    if (isPlatformBrowser(this.platformId)) {
      const storage = request.rememberMe ? localStorage : sessionStorage;
      storage.setItem('varmala-auth', JSON.stringify(response));
    }

    return response;
  }

  private async loginWithDemoOtp(
    request: LoginRequest,
  ): Promise<LoginResponse> {
    await this.delay(550);
    if (
      request.accountType !== 'member' ||
      request.otp !== '123456'
    ) {
      throw new Error('INVALID_CREDENTIALS');
    }

    return {
      accessToken: 'demo-access-token',
      memberId: 'demo-member',
      role: 'member',
    };
  }

  async sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }> {
    await this.delay(450);
    if (!/^([6-9]\d{9})$/.test(mobileNumber)) {
      throw new Error('INVALID_MOBILE');
    }
    return { expiresInSeconds: 300 };
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

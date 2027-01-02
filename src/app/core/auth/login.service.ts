import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';

export interface LoginRequest {
  username: string;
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
  logout(): Promise<{ logout: boolean }>;
}

@Injectable({ providedIn: 'root' })
export class LoginService implements LoginApiContract {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

  async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${API_BASE_URL}/auth/login`,
        {
          username: request.username,
          mobileNumber: request.username,
          password: request.password,
          otp: request.otp,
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

  async sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }> {
    return firstValueFrom(
      this.http.post<{ expiresInSeconds: number }>(
        `${API_BASE_URL}/auth/otp/send`,
        { mobileNumber },
      ),
    );
  }

  async logout(): Promise<{ logout: boolean }> {
    const response = await firstValueFrom(
      this.http.post<{ logout: boolean }>(
        `${API_BASE_URL}/auth/logout`,
        {},
      ),
    );
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('varmala-auth');
      sessionStorage.removeItem('varmala-auth');
    }
    return response;
  }
}

import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface LoginRequest {
  mobileNumber: string;
  password?: string;
  otp?: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  accessToken: string;
  memberId: string;
}

export interface LoginApiContract {
  login(request: LoginRequest): Promise<LoginResponse>;
  sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }>;
}

@Injectable({ providedIn: 'root' })
export class LoginService implements LoginApiContract {
  private readonly platformId = inject(PLATFORM_ID);

  async login(request: LoginRequest): Promise<LoginResponse> {
    await this.delay(550);

    const validPassword =
      request.password === '123456' && request.password !== undefined;
    const validOtp = request.otp === '123456' && request.otp !== undefined;

    if (!validPassword && !validOtp) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const response = {
      accessToken: 'demo-access-token',
      memberId: 'demo-member',
    };

    if (isPlatformBrowser(this.platformId)) {
      const storage = request.rememberMe ? localStorage : sessionStorage;
      storage.setItem('varmala-auth', JSON.stringify(response));
    }

    return response;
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

import { Injectable } from '@angular/core';

export interface ForgotPasswordApiContract {
  sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }>;
  verifyOtp(mobileNumber: string, otp: string): Promise<{ verified: boolean }>;
  resetPassword(
    mobileNumber: string,
    password: string,
  ): Promise<{ reset: boolean }>;
}

@Injectable({ providedIn: 'root' })
export class ForgotPasswordService implements ForgotPasswordApiContract {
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

  async resetPassword(
    mobileNumber: string,
    password: string,
  ): Promise<{ reset: boolean }> {
    await this.delay(550);
    if (!mobileNumber || password.length < 8) {
      throw new Error('INVALID_PASSWORD');
    }
    return { reset: true };
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}

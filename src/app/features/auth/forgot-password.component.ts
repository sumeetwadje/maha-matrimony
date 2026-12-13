import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ForgotPasswordService } from '../../core/auth/forgot-password.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type Language = 'en' | 'mr';
type ResetStep = 'mobile' | 'otp' | 'password' | 'complete';

type TranslationKey =
  | 'brandTagline'
  | 'secureRecovery'
  | 'forgotTitle'
  | 'forgotSubtitle'
  | 'mobileNumber'
  | 'mobileHint'
  | 'sendOtp'
  | 'resendOtp'
  | 'otp'
  | 'otpHint'
  | 'verifyOtp'
  | 'demoOtp'
  | 'newPassword'
  | 'confirmPassword'
  | 'passwordHint'
  | 'resetPassword'
  | 'resetting'
  | 'backToLogin'
  | 'completeTitle'
  | 'completeSubtitle'
  | 'goToLogin'
  | 'invalidMobile'
  | 'invalidOtp'
  | 'passwordMismatch'
  | 'passwordRules'
  | 'required';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    brandTagline: 'A trusted destination for meaningful Maratha matchmaking',
    secureRecovery: 'Secure account recovery',
    forgotTitle: 'Reset your password',
    forgotSubtitle:
      'Verify your mobile number and create a new password for your Varmala account.',
    mobileNumber: 'Mobile number',
    mobileHint: '10-digit mobile number',
    sendOtp: 'Send OTP',
    resendOtp: 'Resend OTP',
    otp: 'One-time password',
    otpHint: '6-digit OTP',
    verifyOtp: 'Verify OTP',
    demoOtp: 'Demo OTP: 123456',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    passwordHint: 'Minimum 8 characters',
    resetPassword: 'Reset password',
    resetting: 'Resetting...',
    backToLogin: 'Back to login',
    completeTitle: 'Password reset complete',
    completeSubtitle:
      'Your password has been updated. You can now sign in with your new password.',
    goToLogin: 'Go to login',
    invalidMobile: 'Enter a valid 10-digit mobile number',
    invalidOtp: 'Enter the demo OTP 123456',
    passwordMismatch: 'Passwords do not match',
    passwordRules:
      'Use at least 8 characters with one uppercase letter and one number.',
    required: 'This field is required',
  },
  mr: {
    brandTagline: 'अर्थपूर्ण मराठी विवाहासाठी विश्वासार्ह ठिकाण',
    secureRecovery: 'सुरक्षित खाते पुनर्प्राप्ती',
    forgotTitle: 'पासवर्ड रीसेट करा',
    forgotSubtitle:
      'मोबाइल नंबर सत्यापित करा आणि वरमाला खात्यासाठी नवीन पासवर्ड तयार करा.',
    mobileNumber: 'मोबाइल नंबर',
    mobileHint: '१० अंकी मोबाइल नंबर',
    sendOtp: 'OTP पाठवा',
    resendOtp: 'OTP पुन्हा पाठवा',
    otp: 'एक-वेळचा पासवर्ड',
    otpHint: '६ अंकी OTP',
    verifyOtp: 'OTP सत्यापित करा',
    demoOtp: 'डेमो OTP: 123456',
    newPassword: 'नवीन पासवर्ड',
    confirmPassword: 'पासवर्ड पुन्हा टाका',
    passwordHint: 'किमान ८ अक्षरे',
    resetPassword: 'पासवर्ड रीसेट करा',
    resetting: 'रीसेट होत आहे...',
    backToLogin: 'लॉग इनकडे परत',
    completeTitle: 'पासवर्ड रीसेट पूर्ण',
    completeSubtitle:
      'आपला पासवर्ड अपडेट झाला आहे. आता नवीन पासवर्डने साइन इन करा.',
    goToLogin: 'लॉग इनवर जा',
    invalidMobile: 'वैध १० अंकी मोबाइल नंबर टाका',
    invalidOtp: 'डेमो OTP 123456 टाका',
    passwordMismatch: 'पासवर्ड जुळत नाहीत',
    passwordRules:
      'किमान ८ अक्षरे, एक मोठा अक्षर आणि एक अंक वापरा.',
    required: 'ही माहिती आवश्यक आहे',
  },
};

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly recoveryService = inject(ForgotPasswordService);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly step = signal<ResetStep>('mobile');
  readonly busy = signal(false);
  readonly errorMessage = signal('');
  readonly otpSent = signal(false);

  readonly form = this.fb.nonNullable.group({
    mobileNumber: [
      '',
      [Validators.required, Validators.pattern(/^([6-9]\d{9})$/)],
    ],
    otp: ['', [Validators.required, Validators.pattern(/^123456$/)]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
      ],
    ],
    confirmPassword: ['', Validators.required],
  });

  t(key: TranslationKey): string {
    return this.languageService.translate(`forgot.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  async sendOtp(): Promise<void> {
    const mobileControl = this.form.controls.mobileNumber;
    mobileControl.markAsTouched();
    if (mobileControl.invalid) {
      this.errorMessage.set(this.t('invalidMobile'));
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      await this.recoveryService.sendOtp(mobileControl.value);
      this.otpSent.set(true);
      this.step.set('otp');
    } catch {
      this.errorMessage.set(this.t('invalidMobile'));
    } finally {
      this.busy.set(false);
    }
  }

  async verifyOtp(): Promise<void> {
    const otpControl = this.form.controls.otp;
    otpControl.markAsTouched();
    if (otpControl.invalid) {
      this.errorMessage.set(this.t('invalidOtp'));
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      await this.recoveryService.verifyOtp(
        this.form.controls.mobileNumber.value,
        otpControl.value,
      );
      this.step.set('password');
    } catch {
      this.errorMessage.set(this.t('invalidOtp'));
    } finally {
      this.busy.set(false);
    }
  }

  async resetPassword(): Promise<void> {
    const passwordControl = this.form.controls.password;
    const confirmControl = this.form.controls.confirmPassword;
    passwordControl.markAsTouched();
    confirmControl.markAsTouched();

    if (passwordControl.invalid) {
      this.errorMessage.set(this.t('passwordRules'));
      return;
    }
    if (passwordControl.value !== confirmControl.value) {
      this.errorMessage.set(this.t('passwordMismatch'));
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      await this.recoveryService.resetPassword(
        this.form.controls.mobileNumber.value,
        passwordControl.value,
      );
      this.step.set('complete');
    } catch {
      this.errorMessage.set(this.t('passwordRules'));
    } finally {
      this.busy.set(false);
    }
  }

  editMobile(): void {
    this.step.set('mobile');
    this.errorMessage.set('');
  }
}

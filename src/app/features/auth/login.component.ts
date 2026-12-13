import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { LoginService } from '../../core/auth/login.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type Language = 'en' | 'mr';
type LoginMode = 'password' | 'otp';
type AccountType = 'member' | 'admin';

type TranslationKey =
  | 'brandTagline'
  | 'secureLogin'
  | 'language'
  | 'welcomeBack'
  | 'loginTitle'
  | 'loginSubtitle'
  | 'passwordLogin'
  | 'otpLogin'
  | 'memberLogin'
  | 'adminLogin'
  | 'mobileNumber'
  | 'mobileHint'
  | 'password'
  | 'passwordHint'
  | 'otp'
  | 'otpHint'
  | 'sendOtp'
  | 'resendOtp'
  | 'rememberMe'
  | 'forgotPassword'
  | 'login'
  | 'loggingIn'
  | 'newToVarmala'
  | 'createProfile'
  | 'privacy'
  | 'invalidMobile'
  | 'invalidCredentials'
  | 'demoPassword'
  | 'demoOtp'
  | 'adminHint'
  | 'required';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    brandTagline: 'A trusted destination for meaningful Maratha matchmaking',
    secureLogin: 'Secure login',
    language: 'Language',
    welcomeBack: 'Welcome back',
    loginTitle: 'Sign in to your Varmala account',
    loginSubtitle:
      'Continue discovering meaningful Maratha connections, safely and privately.',
    passwordLogin: 'Password',
    otpLogin: 'OTP',
    memberLogin: 'Member',
    adminLogin: 'Admin',
    mobileNumber: 'Mobile number',
    mobileHint: '10-digit mobile number',
    password: 'Password',
    passwordHint: 'Enter your password',
    otp: 'One-time password',
    otpHint: '6-digit OTP',
    sendOtp: 'Send OTP',
    resendOtp: 'Resend OTP',
    rememberMe: 'Keep me signed in',
    forgotPassword: 'Forgot password?',
    login: 'Sign in',
    loggingIn: 'Signing in...',
    newToVarmala: 'New to Varmala?',
    createProfile: 'Create your profile',
    privacy:
      'Your contact details and profile activity remain private.',
    invalidMobile: 'Enter a valid 10-digit mobile number',
    invalidCredentials:
      'The details are incorrect. For this demo, use password or OTP 123456.',
    demoPassword: 'Demo password: 123456',
    demoOtp: 'Demo OTP: 123456',
    adminHint: 'Demo admin mobile: 9999999999',
    required: 'This field is required',
  },
  mr: {
    brandTagline: 'अर्थपूर्ण मराठी विवाहासाठी विश्वासार्ह ठिकाण',
    secureLogin: 'सुरक्षित लॉग इन',
    language: 'भाषा',
    welcomeBack: 'पुन्हा स्वागत आहे',
    loginTitle: 'आपल्या वरमाला खात्यात साइन इन करा',
    loginSubtitle:
      'अर्थपूर्ण मराठा नाती सुरक्षित आणि खासगी पद्धतीने शोधत राहा.',
    passwordLogin: 'पासवर्ड',
    otpLogin: 'OTP',
    memberLogin: 'सदस्य',
    adminLogin: 'प्रशासक',
    mobileNumber: 'मोबाइल नंबर',
    mobileHint: '१० अंकी मोबाइल नंबर',
    password: 'पासवर्ड',
    passwordHint: 'आपला पासवर्ड टाका',
    otp: 'एक-वेळचा पासवर्ड',
    otpHint: '६ अंकी OTP',
    sendOtp: 'OTP पाठवा',
    resendOtp: 'OTP पुन्हा पाठवा',
    rememberMe: 'मला साइन इन केलेले ठेवा',
    forgotPassword: 'पासवर्ड विसरलात?',
    login: 'साइन इन',
    loggingIn: 'साइन इन होत आहे...',
    newToVarmala: 'वरमाला वर नवीन?',
    createProfile: 'प्रोफाइल तयार करा',
    privacy: 'आपला संपर्क तपशील आणि प्रोफाइलची गतिविधी खासगी राहते.',
    invalidMobile: 'वैध १० अंकी मोबाइल नंबर टाका',
    invalidCredentials:
      'तपशील चुकीचे आहेत. डेमोसाठी पासवर्ड किंवा OTP 123456 वापरा.',
    demoPassword: 'डेमो पासवर्ड: 123456',
    demoOtp: 'डेमो OTP: 123456',
    adminHint: 'डेमो प्रशासक मोबाइल: 9999999999',
    required: 'ही माहिती आवश्यक आहे',
  },
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly loginMode = signal<LoginMode>('password');
  readonly accountType = signal<AccountType>('member');
  readonly otpSent = signal(false);
  readonly passwordVisible = signal(false);
  readonly busy = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    mobileNumber: ['', [Validators.required, Validators.pattern(/^([6-9]\d{9})$/)]],
    password: ['', Validators.required],
    otp: ['', Validators.required],
    rememberMe: [true],
  });

  t(key: TranslationKey): string {
    return this.languageService.translate(`login.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  setMode(mode: LoginMode): void {
    this.loginMode.set(mode);
    this.errorMessage.set('');
  }

  setAccountType(accountType: AccountType): void {
    this.accountType.set(accountType);
    this.errorMessage.set('');
    if (accountType === 'admin') {
      this.loginMode.set('password');
    }
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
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
      await this.loginService.sendOtp(mobileControl.value);
      this.otpSent.set(true);
    } catch {
      this.errorMessage.set(this.t('invalidMobile'));
    } finally {
      this.busy.set(false);
    }
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    const mobileControl = this.form.controls.mobileNumber;
    const credentialControl =
      this.loginMode() === 'password'
        ? this.form.controls.password
        : this.form.controls.otp;

    if (mobileControl.invalid || credentialControl.invalid) {
      this.errorMessage.set(
        mobileControl.invalid
          ? this.t('invalidMobile')
          : this.t('required'),
      );
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      const response = await this.loginService.login({
        mobileNumber: mobileControl.value,
        password:
          this.loginMode() === 'password'
            ? this.form.controls.password.value
            : undefined,
        otp:
          this.loginMode() === 'otp'
            ? this.form.controls.otp.value
            : undefined,
        rememberMe: this.form.controls.rememberMe.value,
        accountType: this.accountType(),
      });
      await this.router.navigate([
        response.role === 'admin'
          ? '/admin/dashboard'
          : '/member/dashboard',
      ]);
    } catch {
      this.errorMessage.set(this.t('invalidCredentials'));
    } finally {
      this.busy.set(false);
    }
  }
}

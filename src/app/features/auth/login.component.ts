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

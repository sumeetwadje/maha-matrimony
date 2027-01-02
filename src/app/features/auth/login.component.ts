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
    username: ['', Validators.required],
    password: ['', Validators.required],
    otp: [''],
    rememberMe: [true],
  });

  t(key: TranslationKey): string {
    return this.languageService.translate(`login.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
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
    const usernameControl = this.form.controls.username;
    usernameControl.markAsTouched();
    if (!/^([6-9]\d{9})$/.test(usernameControl.value)) {
      this.errorMessage.set(this.t('invalidMobile'));
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      await this.loginService.sendOtp(usernameControl.value);
      this.otpSent.set(true);
    } catch {
      this.errorMessage.set(this.t('invalidMobile'));
    } finally {
      this.busy.set(false);
    }
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    const usernameControl = this.form.controls.username;
    const credentialControl = this.form.controls.password;

    if (usernameControl.invalid || credentialControl.invalid) {
      this.errorMessage.set(
        usernameControl.invalid ? 'Enter your username' : this.t('required'),
      );
      return;
    }

    this.busy.set(true);
    this.errorMessage.set('');
    try {
      const response = await this.loginService.login({
        username: usernameControl.value,
        password: credentialControl.value,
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

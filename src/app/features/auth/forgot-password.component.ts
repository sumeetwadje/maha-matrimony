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
        this.form.controls.otp.value,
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

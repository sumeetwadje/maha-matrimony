import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import {
  ProfileType,
  RegistrationDraft,
} from '../../core/models/registration.models';
import { RegistrationService } from '../../core/services/registration.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type TranslationKey =
  | 'brandTagline'
  | 'secureRegistration'
  | 'savedAutomatically'
  | 'step'
  | 'of'
  | 'account'
  | 'profileType'
  | 'basic'
  | 'community'
  | 'location'
  | 'career'
  | 'accountTitle'
  | 'accountSubtitle'
  | 'mobileNumber'
  | 'mobileHint'
  | 'sendOtp'
  | 'otp'
  | 'otpHint'
  | 'verifyOtp'
  | 'verified'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'passwordHint'
  | 'passwordMismatch'
  | 'profileTypeTitle'
  | 'profileTypeSubtitle'
  | 'self'
  | 'parent'
  | 'guardian'
  | 'sibling'
  | 'basicTitle'
  | 'basicSubtitle'
  | 'fullName'
  | 'gender'
  | 'male'
  | 'female'
  | 'other'
  | 'dateOfBirth'
  | 'height'
  | 'maritalStatus'
  | 'neverMarried'
  | 'divorced'
  | 'widowed'
  | 'communityTitle'
  | 'communitySubtitle'
  | 'community'
  | 'communityField'
  | 'subCommunity'
  | 'surname'
  | 'gotra'
  | 'kuldaivat'
  | 'kuli96'
  | 'optional'
  | 'locationTitle'
  | 'locationSubtitle'
  | 'currentCity'
  | 'state'
  | 'nativeVillage'
  | 'district'
  | 'taluka'
  | 'careerTitle'
  | 'careerSubtitle'
  | 'qualification'
  | 'occupation'
  | 'annualIncome'
  | 'back'
  | 'continue'
  | 'createProfile'
  | 'required'
  | 'invalidMobile'
  | 'invalidOtp'
  | 'demoOtp'
  | 'saving'
  | 'saved'
  | 'saveFailed'
  | 'successTitle'
  | 'successSubtitle'
  | 'registrationId'
  | 'goToDashboard'
  | 'privacyNote';

function passwordMatchValidator(control: AbstractControl): { mismatch: boolean } | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { mismatch: true }
    : null;
}

@Component({
  selector: 'app-registration-wizard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './registration-wizard.component.html',
  styleUrl: './registration-wizard.component.scss',
})
export class RegistrationWizardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly registration = inject(RegistrationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly languageService = inject(LanguageService);
  private formSubscription?: Subscription;
  private saveTimer?: ReturnType<typeof setTimeout>;

  readonly language = this.languageService.language;
  readonly currentStep = signal(1);
  readonly otpSent = signal(false);
  readonly otpVerified = signal(false);
  readonly otpBusy = signal(false);
  readonly otpError = signal('');
  readonly saveStatus = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  readonly submitting = signal(false);
  readonly registrationId = signal('');
  readonly communities = this.registration.communities;
  readonly profileTypes: ProfileType[] = [
    'self',
    'parent',
    'guardian',
    'sibling',
  ];

  readonly steps = [
    'account',
    'profileType',
    'basic',
    'community',
    'location',
    'career',
  ] as const;

  readonly form = this.fb.group({
    account: this.fb.nonNullable.group(
      {
        mobileNumber: ['', [Validators.required, Validators.pattern(/^([6-9]\d{9})$/)]],
        otp: ['', [Validators.required, Validators.pattern(/^123456$/)]],
        email: ['', [Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordMatchValidator },
    ),
    profileType: this.fb.nonNullable.control<ProfileType | ''>(
      '',
      Validators.required,
    ),
    basic: this.fb.nonNullable.group({
      name: ['', Validators.required],
      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      heightCm: this.fb.control<number | null>(null, [
        Validators.min(120),
        Validators.max(230),
      ]),
      maritalStatus: ['', Validators.required],
    }),
    community: this.fb.nonNullable.group({
      communityId: ['maratha', Validators.required],
      subCommunityId: [''],
      surname: [''],
      gotra: [''],
      kuldaivat: [''],
      kuli96: [''],
    }),
    location: this.fb.nonNullable.group({
      currentCity: ['', Validators.required],
      state: ['', Validators.required],
      nativeVillage: [''],
      district: [''],
      taluka: [''],
    }),
    career: this.fb.nonNullable.group({
      qualification: ['', Validators.required],
      occupation: ['', Validators.required],
      annualIncome: [''],
    }),
  });

  readonly progress = computed(() => (this.currentStep() / this.steps.length) * 100);

  constructor() {
    this.restoreDraft();
    void this.restoreServerDraft();
    this.formSubscription = this.form.valueChanges.subscribe(() => {
      this.queueDraftSave();
    });
  }

  t(key: TranslationKey): string {
    return this.languageService.translate(`registration.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
    this.queueDraftSave();
  }

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
  }

  getStepName(index: number): string {
    return this.t(this.steps[index - 1] as TranslationKey);
  }

  isStepComplete(step: number): boolean {
    if (step >= this.currentStep()) {
      return false;
    }
    return this.getStepGroup(step).valid;
  }

  canNavigateTo(step: number): boolean {
    return step <= this.currentStep();
  }

  goToStep(step: number): void {
    if (this.canNavigateTo(step)) {
      this.currentStep.set(step);
      this.saveDraftNow();
    }
  }

  async sendOtp(): Promise<void> {
    const mobileControl = this.form.controls.account.controls.mobileNumber;
    mobileControl.markAsTouched();
    if (mobileControl.invalid) {
      return;
    }

    this.otpBusy.set(true);
    this.otpError.set('');
    try {
      const savedDraft =
        await this.registration.getDraftFromServer(mobileControl.value);
      if (savedDraft) {
        this.applyDraft(savedDraft);
      }
      await this.registration.sendOtp(mobileControl.value);
      this.otpSent.set(true);
      await this.saveDraftNow();
    } catch {
      this.otpError.set(this.t('invalidMobile'));
    } finally {
      this.otpBusy.set(false);
    }
  }

  async verifyOtp(): Promise<void> {
    const account = this.form.controls.account;
    account.controls.otp.markAsTouched();
    if (account.controls.otp.invalid) {
      this.otpError.set(this.t('invalidOtp'));
      return;
    }

    this.otpBusy.set(true);
    this.otpError.set('');
    try {
      const result = await this.registration.verifyOtp(
        account.controls.mobileNumber.value,
        account.controls.otp.value,
      );
      this.otpVerified.set(result.verified);
      this.queueDraftSave();
    } catch {
      this.otpError.set(this.t('invalidOtp'));
    } finally {
      this.otpBusy.set(false);
    }
  }

  nextStep(): void {
    const group = this.getStepGroup(this.currentStep());
    group.markAllAsTouched();

    if (this.currentStep() === 1 && !this.otpVerified()) {
      this.otpError.set(this.t('invalidOtp'));
      return;
    }

    if (this.currentStep() === 1) {
      const account = this.form.controls.account;
      if (account.hasError('mismatch')) {
        account.controls.confirmPassword.markAsTouched();
        this.otpError.set(this.t('passwordMismatch'));
        return;
      }
    }

    if (group.invalid) {
      return;
    }

    if (this.currentStep() < this.steps.length) {
      this.currentStep.update((step) => step + 1);
      this.saveDraftNow();
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((step) => step - 1);
      this.saveDraftNow();
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const result = await this.registration.submitRegistration(this.buildDraft());
      this.registrationId.set(result.registrationId);
      window.sessionStorage.setItem('varmala-profile-id', result.registrationId);
      window.sessionStorage.setItem(
        'varmala-auth',
        JSON.stringify({
          accessToken: result.accessToken,
          memberId: result.memberId,
          role: result.role,
        }),
      );
    } finally {
      this.submitting.set(false);
    }
  }

  async saveDraftNow(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.saveStatus.set('saving');
    try {
      await this.registration.saveDraft(this.buildDraft());
      this.saveStatus.set('saved');
    } catch {
      this.saveStatus.set('failed');
    }
  }

  private queueDraftSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => {
      void this.saveDraftNow();
    }, 500);
  }

  private restoreDraft(): void {
    const draft = this.registration.getDraft();
    if (!draft) {
      return;
    }

    this.languageService.setLanguage(draft.language);
    this.currentStep.set(draft.currentStep);
    this.otpVerified.set(draft.account.otpVerified);
    this.otpSent.set(draft.account.otpVerified);
    this.form.patchValue({
      account: {
        mobileNumber: draft.account.mobileNumber,
        email: draft.account.email,
        otp: draft.account.otpVerified ? '123456' : '',
        password: draft.account.password,
        confirmPassword: draft.account.confirmPassword,
      },
      profileType: draft.profileType,
      basic: draft.basic,
      community: draft.community,
      location: draft.location,
      career: draft.career,
    });
  }

  private async restoreServerDraft(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const mobileNumber =
      this.form.controls.account.controls.mobileNumber.value;
    if (!mobileNumber) {
      return;
    }
    try {
      const draft =
        await this.registration.getDraftFromServer(mobileNumber);
      if (draft) {
        this.applyDraft(draft);
      }
    } catch {
      // Keep local draft behavior as a fallback.
    }
  }

  private applyDraft(draft: RegistrationDraft): void {
    this.languageService.setLanguage(draft.language);
    this.currentStep.set(draft.currentStep);
    this.otpVerified.set(draft.account.otpVerified);
    this.otpSent.set(draft.account.otpVerified);
    this.form.patchValue({
      account: {
        mobileNumber: draft.account.mobileNumber,
        email: draft.account.email,
        otp: draft.account.otpVerified ? '123456' : '',
        password: draft.account.password,
        confirmPassword: draft.account.confirmPassword,
      },
      profileType: draft.profileType,
      basic: draft.basic,
      community: draft.community,
      location: draft.location,
      career: draft.career,
    });
  }

  private buildDraft(): RegistrationDraft {
    const value = this.form.getRawValue();
    return {
      currentStep: this.currentStep(),
      language: this.language(),
      account: {
        mobileNumber: value.account.mobileNumber,
        email: value.account.email,
        otpVerified: this.otpVerified(),
        otp: value.account.otp,
        password: value.account.password,
        confirmPassword: value.account.confirmPassword,
      },
      profileType: value.profileType,
      basic: value.basic,
      community: value.community,
      location: value.location,
      career: value.career,
    };
  }

  private getStepGroup(step: number) {
    switch (step) {
      case 1:
        return this.form.controls.account;
      case 2:
        return this.form.controls.profileType;
      case 3:
        return this.form.controls.basic;
      case 4:
        return this.form.controls.community;
      case 5:
        return this.form.controls.location;
      case 6:
        return this.form.controls.career;
      default:
        return this.form;
    }
  }
}

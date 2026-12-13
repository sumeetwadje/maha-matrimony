import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import {
  Language,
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

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    brandTagline: 'A trusted destination for meaningful Maratha matchmaking',
    secureRegistration: 'Secure registration',
    savedAutomatically: 'Your progress is saved automatically',
    step: 'Step',
    of: 'of',
    account: 'Account',
    profileType: 'Profile type',
    basic: 'Basic details',
    community: 'Community',
    location: 'Location',
    career: 'Education & career',
    accountTitle: 'Let’s begin with your account',
    accountSubtitle: 'Verify your mobile number to create a secure profile.',
    mobileNumber: 'Mobile number',
    mobileHint: 'Enter a 10-digit Indian mobile number',
    sendOtp: 'Send OTP',
    otp: 'OTP',
    otpHint: 'For this demo, use 123456',
    verifyOtp: 'Verify OTP',
    verified: 'Mobile verified',
    email: 'Email address',
    profileTypeTitle: 'Who is this profile for?',
    profileTypeSubtitle: 'Choose the person managing this matrimonial profile.',
    self: 'Myself',
    parent: 'Parent',
    guardian: 'Guardian',
    sibling: 'Sibling',
    basicTitle: 'Tell us about the profile',
    basicSubtitle: 'These details help create an accurate and respectful profile.',
    fullName: 'Full name',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    dateOfBirth: 'Date of birth',
    height: 'Height (cm)',
    maritalStatus: 'Marital status',
    neverMarried: 'Never married',
    divorced: 'Divorced',
    widowed: 'Widowed',
    communityTitle: 'Community and family details',
    communitySubtitle: 'Community fields are optional and can be updated later.',
    communityField: 'Community',
    subCommunity: 'Sub-community',
    surname: 'Surname / आडनाव',
    gotra: 'Gotra',
    kuldaivat: 'Kuldaivat',
    kuli96: '96 Kuli information',
    optional: 'Optional',
    locationTitle: 'Where does the family belong?',
    locationSubtitle: 'Add current and native place details.',
    currentCity: 'Current city',
    state: 'State',
    nativeVillage: 'Native village',
    district: 'District',
    taluka: 'Taluka',
    careerTitle: 'Education and career',
    careerSubtitle: 'Add the profile’s education and professional details.',
    qualification: 'Highest qualification',
    occupation: 'Occupation',
    annualIncome: 'Annual income',
    back: 'Back',
    continue: 'Continue',
    createProfile: 'Create profile',
    required: 'This field is required',
    invalidMobile: 'Enter a valid 10-digit mobile number',
    invalidOtp: 'Enter the demo OTP 123456',
    demoOtp: 'Demo OTP: 123456',
    saving: 'Saving...',
    saved: 'Progress saved',
    saveFailed: 'Could not save progress',
    successTitle: 'Your profile has been created',
    successSubtitle: 'You can now complete family details, photos and preferences.',
    registrationId: 'Registration ID',
    goToDashboard: 'Continue profile setup',
    privacyNote: 'Your contact details remain private by default.',
  },
  mr: {
    brandTagline: 'अर्थपूर्ण मराठी विवाहासाठी विश्वासार्ह ठिकाण',
    secureRegistration: 'सुरक्षित नोंदणी',
    savedAutomatically: 'आपली प्रगती आपोआप जतन होते',
    step: 'पायरी',
    of: 'पैकी',
    account: 'खाते',
    profileType: 'प्रोफाइल प्रकार',
    basic: 'मूलभूत माहिती',
    community: 'समुदाय',
    location: 'स्थान',
    career: 'शिक्षण व व्यवसाय',
    accountTitle: 'आपल्या खात्यासह सुरुवात करूया',
    accountSubtitle: 'सुरक्षित प्रोफाइलसाठी मोबाइल नंबर सत्यापित करा.',
    mobileNumber: 'मोबाइल नंबर',
    mobileHint: '१० अंकी भारतीय मोबाइल नंबर टाका',
    sendOtp: 'OTP पाठवा',
    otp: 'OTP',
    otpHint: 'डेमोसाठी 123456 वापरा',
    verifyOtp: 'OTP सत्यापित करा',
    verified: 'मोबाइल सत्यापित',
    email: 'ईमेल पत्ता',
    profileTypeTitle: 'हे प्रोफाइल कोणासाठी आहे?',
    profileTypeSubtitle: 'हे विवाह प्रोफाइल व्यवस्थापित करणारी व्यक्ती निवडा.',
    self: 'स्वतः',
    parent: 'पालक',
    guardian: 'पालक / संरक्षक',
    sibling: 'भावंड',
    basicTitle: 'प्रोफाइलची माहिती द्या',
    basicSubtitle: 'अचूक आणि आदरयुक्त प्रोफाइल तयार करण्यासाठी ही माहिती उपयुक्त आहे.',
    fullName: 'पूर्ण नाव',
    gender: 'लिंग',
    male: 'पुरुष',
    female: 'स्त्री',
    other: 'इतर',
    dateOfBirth: 'जन्मतारीख',
    height: 'उंची (सेमी)',
    maritalStatus: 'वैवाहिक स्थिती',
    neverMarried: 'अविवाहित',
    divorced: 'घटस्फोटित',
    widowed: 'विधवा / विधुर',
    communityTitle: 'समुदाय आणि कौटुंबिक माहिती',
    communitySubtitle: 'समुदायाची माहिती ऐच्छिक आहे आणि नंतर बदलता येते.',
    communityField: 'समुदाय',
    subCommunity: 'उप-समुदाय',
    surname: 'आडनाव',
    gotra: 'गोत्र',
    kuldaivat: 'कुलदैवत',
    kuli96: '९६ कुळी माहिती',
    optional: 'ऐच्छिक',
    locationTitle: 'कुटुंब कुठे राहते?',
    locationSubtitle: 'सध्याचे आणि मूळ स्थान तपशील भरा.',
    currentCity: 'सध्याचे शहर',
    state: 'राज्य',
    nativeVillage: 'मूळ गाव',
    district: 'जिल्हा',
    taluka: 'तालुका',
    careerTitle: 'शिक्षण आणि व्यवसाय',
    careerSubtitle: 'प्रोफाइलचे शिक्षण आणि व्यवसाय तपशील भरा.',
    qualification: 'सर्वोच्च शिक्षण',
    occupation: 'व्यवसाय',
    annualIncome: 'वार्षिक उत्पन्न',
    back: 'मागे',
    continue: 'पुढे',
    createProfile: 'प्रोफाइल तयार करा',
    required: 'ही माहिती आवश्यक आहे',
    invalidMobile: 'वैध १० अंकी मोबाइल नंबर टाका',
    invalidOtp: 'डेमो OTP 123456 टाका',
    demoOtp: 'डेमो OTP: 123456',
    saving: 'जतन होत आहे...',
    saved: 'प्रगती जतन झाली',
    saveFailed: 'प्रगती जतन करता आली नाही',
    successTitle: 'आपले प्रोफाइल तयार झाले',
    successSubtitle: 'आता कौटुंबिक माहिती, फोटो आणि पसंती पूर्ण करू शकता.',
    registrationId: 'नोंदणी क्रमांक',
    goToDashboard: 'प्रोफाइल सेटअप पुढे सुरू करा',
    privacyNote: 'आपला संपर्क तपशील डिफॉल्टनुसार खासगी राहतो.',
  },
};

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
    account: this.fb.nonNullable.group({
      mobileNumber: ['', [Validators.required, Validators.pattern(/^([6-9]\d{9})$/)]],
      otp: ['', [Validators.required, Validators.pattern(/^123456$/)]],
      email: ['', [Validators.email]],
    }),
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
      await this.registration.sendOtp(mobileControl.value);
      this.otpSent.set(true);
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

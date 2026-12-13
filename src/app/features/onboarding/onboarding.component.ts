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
import { Router, RouterLink } from '@angular/router';

import {
  Language,
  OnboardingDraft,
} from '../../core/models/onboarding.models';
import { OnboardingService } from '../../core/services/onboarding.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type TranslationKey =
  | 'brandTagline'
  | 'secureOnboarding'
  | 'savedAutomatically'
  | 'step'
  | 'of'
  | 'family'
  | 'photos'
  | 'lifestyle'
  | 'horoscope'
  | 'preferences'
  | 'familyTitle'
  | 'familySubtitle'
  | 'familyType'
  | 'nuclear'
  | 'joint'
  | 'other'
  | 'fatherOccupation'
  | 'motherOccupation'
  | 'siblings'
  | 'familyValues'
  | 'photosTitle'
  | 'photosSubtitle'
  | 'uploadPhotos'
  | 'photoHint'
  | 'optional'
  | 'lifestyleTitle'
  | 'lifestyleSubtitle'
  | 'diet'
  | 'vegetarian'
  | 'eggetarian'
  | 'nonVegetarian'
  | 'drinking'
  | 'doesNotDrink'
  | 'occasionally'
  | 'socially'
  | 'smoking'
  | 'doesNotSmoke'
  | 'occasionallySmokes'
  | 'languages'
  | 'horoscopeTitle'
  | 'horoscopeSubtitle'
  | 'rashi'
  | 'nakshatra'
  | 'manglik'
  | 'yes'
  | 'no'
  | 'kundaliAvailable'
  | 'preferencesTitle'
  | 'preferencesSubtitle'
  | 'ageRange'
  | 'to'
  | 'expectedEducation'
  | 'expectedProfession'
  | 'preferredLocations'
  | 'acceptDivorced'
  | 'partnerNotes'
  | 'back'
  | 'continue'
  | 'completeProfile'
  | 'saving'
  | 'saved'
  | 'saveFailed'
  | 'completeTitle'
  | 'completeSubtitle'
  | 'profileId'
  | 'goToDashboard'
  | 'required';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    brandTagline: 'A trusted destination for meaningful Maratha matchmaking',
    secureOnboarding: 'Secure profile setup',
    savedAutomatically: 'Your progress is saved automatically',
    step: 'Step',
    of: 'of',
    family: 'Family',
    photos: 'Photos',
    lifestyle: 'Lifestyle',
    horoscope: 'Horoscope',
    preferences: 'Preferences',
    familyTitle: 'Tell us about your family',
    familySubtitle:
      'Family details help create a complete and respectful profile.',
    familyType: 'Family type',
    nuclear: 'Nuclear family',
    joint: 'Joint family',
    other: 'Other',
    fatherOccupation: 'Father’s occupation',
    motherOccupation: 'Mother’s occupation',
    siblings: 'Siblings',
    familyValues: 'Family values',
    photosTitle: 'Add profile photographs',
    photosSubtitle:
      'Add clear photographs. Photos remain private until you choose to share them.',
    uploadPhotos: 'Upload photographs',
    photoHint: 'PNG or JPG, up to 5 MB each',
    optional: 'Optional',
    lifestyleTitle: 'Lifestyle and language',
    lifestyleSubtitle:
      'Add preferences that help create compatible connections.',
    diet: 'Diet',
    vegetarian: 'Vegetarian',
    eggetarian: 'Eggetarian',
    nonVegetarian: 'Non-vegetarian',
    drinking: 'Drinking',
    doesNotDrink: 'Does not drink',
    occasionally: 'Occasionally',
    socially: 'Socially',
    smoking: 'Smoking',
    doesNotSmoke: 'Does not smoke',
    occasionallySmokes: 'Occasionally',
    languages: 'Languages known',
    horoscopeTitle: 'Horoscope details',
    horoscopeSubtitle:
      'Horoscope information is optional and can be skipped.',
    rashi: 'Rashi',
    nakshatra: 'Nakshatra',
    manglik: 'Manglik',
    yes: 'Yes',
    no: 'No',
    kundaliAvailable: 'Kundali available',
    preferencesTitle: 'Partner preferences',
    preferencesSubtitle:
      'Tell us what matters in a partner. You can update these later.',
    ageRange: 'Preferred age range',
    to: 'to',
    expectedEducation: 'Expected education',
    expectedProfession: 'Expected profession',
    preferredLocations: 'Preferred locations',
    acceptDivorced: 'Open to divorced profiles',
    partnerNotes: 'Additional preferences',
    back: 'Back',
    continue: 'Continue',
    completeProfile: 'Complete profile',
    saving: 'Saving...',
    saved: 'Progress saved',
    saveFailed: 'Could not save progress',
    completeTitle: 'Your profile is ready',
    completeSubtitle:
      'Your onboarding is complete. You can now explore matches and continue updating your profile.',
    profileId: 'Profile ID',
    goToDashboard: 'Go to dashboard',
    required: 'This field is required',
  },
  mr: {
    brandTagline: 'अर्थपूर्ण मराठी विवाहासाठी विश्वासार्ह ठिकाण',
    secureOnboarding: 'सुरक्षित प्रोफाइल सेटअप',
    savedAutomatically: 'आपली प्रगती आपोआप जतन होते',
    step: 'पायरी',
    of: 'पैकी',
    family: 'कुटुंब',
    photos: 'फोटो',
    lifestyle: 'जीवनशैली',
    horoscope: 'कुंडली',
    preferences: 'पसंती',
    familyTitle: 'आपल्या कुटुंबाबद्दल सांगा',
    familySubtitle:
      'कुटुंबाची माहिती पूर्ण आणि आदरयुक्त प्रोफाइल तयार करण्यास मदत करते.',
    familyType: 'कुटुंब प्रकार',
    nuclear: 'एकल कुटुंब',
    joint: 'संयुक्त कुटुंब',
    other: 'इतर',
    fatherOccupation: 'वडिलांचा व्यवसाय',
    motherOccupation: 'आईचा व्यवसाय',
    siblings: 'भावंडे',
    familyValues: 'कुटुंबाची मूल्ये',
    photosTitle: 'प्रोफाइल फोटो भरा',
    photosSubtitle:
      'स्पष्ट फोटो भरा. आपण शेअर निवडत नाही तोपर्यंत फोटो खासगी राहतात.',
    uploadPhotos: 'फोटो अपलोड करा',
    photoHint: 'PNG किंवा JPG, प्रत्येक ५ MB पर्यंत',
    optional: 'ऐच्छिक',
    lifestyleTitle: 'जीवनशैली आणि भाषा',
    lifestyleSubtitle:
      'योग्य जोडणीसाठी जीवनशैलीची पसंती भरा.',
    diet: 'आहार',
    vegetarian: 'शाकाहारी',
    eggetarian: 'अंडे खाते',
    nonVegetarian: 'मांसाहारी',
    drinking: 'मद्यपान',
    doesNotDrink: 'मद्यपान करत नाही',
    occasionally: 'कधीकधी',
    socially: 'समाजकार्याच्या वेळी',
    smoking: 'धूम्रपान',
    doesNotSmoke: 'धूम्रपान करत नाही',
    occasionallySmokes: 'कधीकधी',
    languages: 'ज्ञात भाषा',
    horoscopeTitle: 'कुंडली माहिती',
    horoscopeSubtitle:
      'कुंडली माहिती ऐच्छिक आहे आणि वगळता येते.',
    rashi: 'राशी',
    nakshatra: 'नक्षत्र',
    manglik: 'मांगलिक',
    yes: 'होय',
    no: 'नाही',
    kundaliAvailable: 'कुंडली उपलब्ध',
    preferencesTitle: 'जोडीदाराची पसंती',
    preferencesSubtitle:
      'जोडीदारात काय महत्त्वाचे आहे ते सांगा. नंतर बदलता येते.',
    ageRange: 'प्राधान्यीकृत वय गट',
    to: 'ते',
    expectedEducation: 'अपेक्षित शिक्षण',
    expectedProfession: 'अपेक्षित व्यवसाय',
    preferredLocations: 'प्राधान्यीकृत स्थान',
    acceptDivorced: 'घटस्फोटित प्रोफाइल स्वीकारा',
    partnerNotes: 'अतिरिक्त पसंती',
    back: 'मागे',
    continue: 'पुढे',
    completeProfile: 'प्रोफाइल पूर्ण करा',
    saving: 'जतन होत आहे...',
    saved: 'प्रगती जतन झाली',
    saveFailed: 'प्रगती जतन करता आली नाही',
    completeTitle: 'आपले प्रोफाइल तयार आहे',
    completeSubtitle:
      'ऑनबोर्डिंग पूर्ण झाली. आता जोडणी शोधा आणि प्रोफाइल अद्ययावत करा.',
    profileId: 'प्रोफाइल क्रमांक',
    goToDashboard: 'डॅशबोर्डवर जा',
    required: 'ही माहिती आवश्यक आहे',
  },
};

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './onboarding.component.html',
  styleUrl: './onboarding.component.scss',
})
export class OnboardingComponent {
  private readonly fb = inject(FormBuilder);
  private readonly onboardingService = inject(OnboardingService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);
  private saveTimer?: ReturnType<typeof setTimeout>;

  readonly language = this.languageService.language;
  readonly currentStep = signal(1);
  readonly saveStatus = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  readonly submitting = signal(false);
  readonly profileId = signal('');
  readonly photoPreviews = signal<string[]>([]);
  readonly photoError = signal('');

  readonly steps = [
    'family',
    'photos',
    'lifestyle',
    'horoscope',
    'preferences',
  ] as const;

  readonly form = this.fb.nonNullable.group({
    family: this.fb.nonNullable.group({
      familyType: ['', Validators.required],
      fatherOccupation: [''],
      motherOccupation: [''],
      siblings: [''],
      familyValues: ['', Validators.required],
    }),
    photos: this.fb.nonNullable.group({
      fileNames: [[] as string[]],
    }),
    lifestyle: this.fb.nonNullable.group({
      diet: ['', Validators.required],
      drinking: ['', Validators.required],
      smoking: ['', Validators.required],
      languages: ['', Validators.required],
    }),
    horoscope: this.fb.nonNullable.group({
      rashi: [''],
      nakshatra: [''],
      manglik: [''],
      kundaliAvailable: [false],
    }),
    preferences: this.fb.nonNullable.group({
      minAge: [25, [Validators.required, Validators.min(18)]],
      maxAge: [35, [Validators.required, Validators.max(70)]],
      expectedEducation: [''],
      expectedProfession: [''],
      preferredLocations: [''],
      acceptDivorced: [false],
      partnerNotes: [''],
    }),
  });

  readonly progress = computed(
    () => (this.currentStep() / this.steps.length) * 100,
  );

  constructor() {
    this.restoreDraft();
    this.form.valueChanges.subscribe(() => this.queueDraftSave());
  }

  t(key: TranslationKey): string {
    return this.languageService.translate(`onboarding.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
    this.queueDraftSave();
  }

  getStepName(index: number): string {
    return this.t(this.steps[index - 1] as TranslationKey);
  }

  isStepComplete(step: number): boolean {
    return step < this.currentStep() && this.getStepGroup(step).valid;
  }

  canNavigateTo(step: number): boolean {
    return step <= this.currentStep();
  }

  goToStep(step: number): void {
    if (this.canNavigateTo(step)) {
      this.currentStep.set(step);
      void this.saveDraftNow();
    }
  }

  nextStep(): void {
    const group = this.getStepGroup(this.currentStep());
    group.markAllAsTouched();
    if (group.invalid) {
      return;
    }

    if (this.currentStep() < this.steps.length) {
      this.currentStep.update((step) => step + 1);
      void this.saveDraftNow();
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((step) => step - 1);
      void this.saveDraftNow();
    }
  }

  async complete(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const result = await this.onboardingService.completeOnboarding(
        this.buildDraft(),
      );
      this.profileId.set(result.profileId);
    } finally {
      this.submitting.set(false);
    }
  }

  handlePhotos(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.photoError.set('');

    if (files.length + this.photoPreviews().length > 6) {
      this.photoError.set('You can upload up to 6 photographs.');
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !['image/png', 'image/jpeg'].includes(file.type) ||
        file.size > 5 * 1024 * 1024,
    );
    if (invalidFile) {
      this.photoError.set('Use PNG or JPG files no larger than 5 MB.');
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.photoPreviews.update((previews) => [
            ...previews,
            reader.result as string,
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    this.form.controls.photos.controls.fileNames.setValue([
      ...this.form.controls.photos.controls.fileNames.value,
      ...files.map((file) => file.name),
    ]);
  }

  removePhoto(index: number): void {
    this.photoPreviews.update((previews) =>
      previews.filter((_, currentIndex) => currentIndex !== index),
    );
    this.form.controls.photos.controls.fileNames.setValue(
      this.form.controls.photos.controls.fileNames.value.filter(
        (_, currentIndex) => currentIndex !== index,
      ),
    );
  }

  async goToDashboard(): Promise<void> {
    await this.router.navigate(['/member/dashboard']);
  }

  async saveDraftNow(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.saveStatus.set('saving');
    try {
      await this.onboardingService.saveDraft(this.buildDraft());
      this.saveStatus.set('saved');
    } catch {
      this.saveStatus.set('failed');
    }
  }

  private queueDraftSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => void this.saveDraftNow(), 500);
  }

  private restoreDraft(): void {
    const draft = this.onboardingService.getDraft();
    if (!draft) {
      return;
    }
    this.languageService.setLanguage(draft.language);
    this.currentStep.set(draft.currentStep);
    this.form.patchValue({
      family: draft.family,
      photos: draft.photos,
      lifestyle: draft.lifestyle,
      horoscope: draft.horoscope,
      preferences: draft.preferences,
    });
  }

  private buildDraft(): OnboardingDraft {
    const value = this.form.getRawValue();
    return {
      currentStep: this.currentStep(),
      language: this.language(),
      family: value.family,
      photos: value.photos,
      lifestyle: value.lifestyle,
      horoscope: value.horoscope,
      preferences: value.preferences,
    };
  }

  private getStepGroup(step: number) {
    switch (step) {
      case 1:
        return this.form.controls.family;
      case 2:
        return this.form.controls.photos;
      case 3:
        return this.form.controls.lifestyle;
      case 4:
        return this.form.controls.horoscope;
      case 5:
        return this.form.controls.preferences;
      default:
        return this.form;
    }
  }
}

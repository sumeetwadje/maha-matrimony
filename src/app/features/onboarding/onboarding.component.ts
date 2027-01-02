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
  private photoFiles: File[] = [];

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
    void this.restoreServerDraft();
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
      const profileId = window.sessionStorage.getItem('varmala-profile-id');
      if (!profileId) {
        throw new Error('PROFILE_ID_MISSING');
      }
      if (this.photoFiles.length > 0) {
        await this.onboardingService.uploadPhotos(profileId, this.photoFiles);
      }
      const result = await this.onboardingService.completeOnboarding(
        profileId,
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

    if (files.length + this.photoPreviews().length > 5) {
      this.photoError.set('You can upload up to 5 photographs.');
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
    this.photoFiles = [...this.photoFiles, ...files];

    this.form.controls.photos.controls.fileNames.setValue([
      ...this.form.controls.photos.controls.fileNames.value,
      ...files.map((file) => file.name),
    ]);
  }

  removePhoto(index: number): void {
    this.photoPreviews.update((previews) =>
      previews.filter((_, currentIndex) => currentIndex !== index),
    );
    this.photoFiles = this.photoFiles.filter(
      (_, currentIndex) => currentIndex !== index,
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

  private async restoreServerDraft(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const profileId = sessionStorage.getItem('varmala-profile-id');
    if (!profileId) {
      return;
    }
    try {
      const draft =
        await this.onboardingService.getDraftFromServer(profileId);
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
    } catch {
      // Keep the local draft fallback when the server draft is unavailable.
    }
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

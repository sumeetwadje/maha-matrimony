export type Language = 'en' | 'mr';

export interface OnboardingDraft {
  currentStep: number;
  language: Language;
  family: {
    familyType: string;
    fatherOccupation: string;
    motherOccupation: string;
    siblings: string;
    familyValues: string;
  };
  photos: {
    fileNames: string[];
  };
  lifestyle: {
    diet: string;
    drinking: string;
    smoking: string;
    languages: string;
  };
  horoscope: {
    rashi: string;
    nakshatra: string;
    manglik: string;
    kundaliAvailable: boolean;
  };
  preferences: {
    minAge: number;
    maxAge: number;
    expectedEducation: string;
    expectedProfession: string;
    preferredLocations: string;
    acceptDivorced: boolean;
    partnerNotes: string;
  };
}

export interface OnboardingApiContract {
  saveDraft(draft: OnboardingDraft): Promise<{ savedAt: string }>;
  getDraftFromServer(profileId: string): Promise<OnboardingDraft | null>;
  uploadPhotos(profileId: string, photos: File[]): Promise<{ photos: string[] }>;
  completeOnboarding(
    profileId: string,
    draft: OnboardingDraft,
  ): Promise<{ profileId: string }>;
}

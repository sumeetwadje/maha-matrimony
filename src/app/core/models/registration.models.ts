export type Language = 'en' | 'mr';

export type ProfileType = 'self' | 'parent' | 'guardian' | 'sibling';

export interface CommunityOption {
  id: string;
  name: string;
  nameMarathi: string;
}

export interface RegistrationDraft {
  currentStep: number;
  language: Language;
  account: {
    mobileNumber: string;
    email: string;
    otpVerified: boolean;
    otp: string;
    password: string;
    confirmPassword: string;
  };
  profileType: ProfileType | '';
  basic: {
    name: string;
    gender: string;
    dateOfBirth: string;
    heightCm: number | null;
    maritalStatus: string;
  };
  community: {
    communityId: string;
    subCommunityId: string;
    surname: string;
    gotra: string;
    kuldaivat: string;
    kuli96: string;
  };
  location: {
    currentCity: string;
    state: string;
    nativeVillage: string;
    district: string;
    taluka: string;
  };
  career: {
    qualification: string;
    occupation: string;
    annualIncome: string;
  };
}

export interface RegistrationApiContract {
  sendOtp(mobileNumber: string): Promise<{ expiresInSeconds: number }>;
  verifyOtp(mobileNumber: string, otp: string): Promise<{ verified: boolean }>;
  saveDraft(draft: RegistrationDraft): Promise<{ savedAt: string }>;
  getDraftFromServer(mobileNumber: string): Promise<RegistrationDraft | null>;
  submitRegistration(draft: RegistrationDraft): Promise<{
    registrationId: string;
    accessToken: string;
    memberId: string;
    role: 'member';
  }>;
}

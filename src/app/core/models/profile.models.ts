export interface MemberProfile {
  id: string;
  profileCode?: string;
  name: string;
  age: number;
  height: string;
  location: string;
  nativePlace: string;
  profession: string;
  education: string;
  annualIncome: string;
  maritalStatus: string;
  familyType: string;
  lifestyle: {
    diet: string;
    drinking: string;
    smoking: string;
  };
  community: string;
  surname: string;
  subCommunity?: string;
  district?: string;
  taluka?: string;
  about: string;
  gender: 'Bride' | 'Groom';
  image: string;
  photos: string[];
  compatibility: number;
  verified: boolean;
  family: {
    type: string;
    values: string;
    father: string;
    mother: string;
  };
  horoscope: {
    rashi: string;
    nakshatra: string;
    manglik: string;
  };
  preferences: string[];
  dateOfBirth?: string;
  registeredAt?: string;
  createdAt?: string;
  nativeDistrict?: string;
}

export interface ProfileSearchFilters {
  profileId: string;
  lookingFor: 'Bride' | 'Groom';
  minAge: number;
  maxAge: number;
  location: string;
  education: string;
  profession: string;
  maritalStatus: string;
  heightMin: number;
  heightMax: number;
  surname: string;
  subCommunity: string;
  nativeVillage: string;
  district: string;
  taluka: string;
  annualIncome: string;
  familyType: string;
  diet: string;
  horoscope: string;
}

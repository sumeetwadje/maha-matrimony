import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import {
  MemberProfile,
  ProfileSearchFilters,
} from '../models/profile.models';
import { MatchmakingService } from './matchmaking.service';
import { API_BASE_URL } from '../config/api.config';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, '');

const profiles: MemberProfile[] = [
  {
    id: 'varmala-1042',
    name: 'Sanket',
    age: 31,
    height: '5 ft 10 in',
    location: 'Mumbai, Maharashtra',
    nativePlace: 'Satara, Maharashtra',
    profession: 'Entrepreneur',
    education: 'MBA',
    annualIncome: '₹20–25 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Patil',
    familyType: 'Nuclear',
    gender: 'Groom',
    about:
      'A thoughtful, family-oriented person who values meaningful conversations, tradition and a balanced modern lifestyle.',
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 92,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Traditional with modern outlook',
      father: 'Retired government officer',
      mother: 'Homemaker',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Does not drink', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Vrishabha', nakshatra: 'Rohini', manglik: 'No' },
    preferences: ['Maratha', 'Age 25–30', 'Pune or Mumbai', 'Postgraduate'],
  },
  {
    id: 'varmala-1088',
    name: 'Rohan',
    age: 30,
    height: '5 ft 9 in',
    location: 'Pune, Maharashtra',
    nativePlace: 'Kolhapur, Maharashtra',
    profession: 'Software Engineer',
    education: 'M.Tech',
    annualIncome: '₹15–20 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Jadhav',
    familyType: 'Joint',
    gender: 'Groom',
    about:
      'An easy-going engineer who enjoys travel, family gatherings and building a supportive partnership.',
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 89,
    verified: true,
    family: {
      type: 'Joint family',
      values: 'Family oriented',
      father: 'Business owner',
      mother: 'Teacher',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Occasionally', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Mesha', nakshatra: 'Ashwini', manglik: 'No' },
    preferences: ['Maratha', 'Age 26–31', 'Maharashtra', 'Graduate or above'],
  },
  {
    id: 'varmala-1125',
    name: 'Omkar',
    age: 32,
    height: '5 ft 11 in',
    location: 'Nagpur, Maharashtra',
    nativePlace: 'Amravati, Maharashtra',
    profession: 'Civil Engineer',
    education: 'B.E.',
    annualIncome: '₹12–15 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Deshmukh',
    familyType: 'Nuclear',
    gender: 'Groom',
    about:
      'A calm and responsible professional who appreciates culture, close family bonds and a simple lifestyle.',
    image:
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 86,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Traditional',
      father: 'Engineer',
      mother: 'Homemaker',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Does not drink', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Karka', nakshatra: 'Punarvasu', manglik: 'No' },
    preferences: ['Maratha', 'Age 27–32', 'Vidarbha or Pune', 'Graduate'],
  },
  {
    id: 'varmala-1201',
    name: 'Aditya',
    age: 29,
    height: '5 ft 8 in',
    location: 'Nashik, Maharashtra',
    nativePlace: 'Jalgaon, Maharashtra',
    profession: 'Architect',
    education: 'B.Arch',
    annualIncome: '₹10–12 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'More',
    familyType: 'Nuclear',
    gender: 'Groom',
    about:
      'Creative, grounded and close to family, with a love for art, travel and thoughtful conversation.',
    image:
      'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 84,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Modern with traditional roots',
      father: 'Doctor',
      mother: 'Entrepreneur',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Occasionally', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Tula', nakshatra: 'Swati', manglik: 'No' },
    preferences: ['Maratha', 'Age 25–30', 'Maharashtra', 'Graduate'],
  },
  {
    id: 'varmala-2014',
    name: 'Prajakta',
    age: 29,
    height: '5 ft 5 in',
    location: 'Pune, Maharashtra',
    nativePlace: 'Kolhapur, Maharashtra',
    profession: 'Architect',
    education: 'M.Arch',
    annualIncome: '₹12–15 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Kulkarni',
    familyType: 'Nuclear',
    gender: 'Bride',
    about:
      'A thoughtful architect who values creativity, family bonds and a warm, balanced partnership.',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 94,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Traditional with modern outlook',
      father: 'Bank officer',
      mother: 'Homemaker',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Does not drink', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Vrishabha', nakshatra: 'Rohini', manglik: 'No' },
    preferences: ['Maratha', 'Age 30–35', 'Pune or Mumbai', 'Postgraduate'],
  },
  {
    id: 'varmala-2058',
    name: 'Ananya',
    age: 28,
    height: '5 ft 4 in',
    location: 'Nagpur, Maharashtra',
    nativePlace: 'Amravati, Maharashtra',
    profession: 'Doctor',
    education: 'MBBS, MD',
    annualIncome: '₹15–20 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Deshpande',
    familyType: 'Joint',
    gender: 'Bride',
    about:
      'A caring doctor with a calm nature, strong family values and interest in travel and culture.',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 91,
    verified: true,
    family: {
      type: 'Joint family',
      values: 'Family oriented',
      father: 'Professor',
      mother: 'Doctor',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Does not drink', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Mithuna', nakshatra: 'Punarvasu', manglik: 'No' },
    preferences: ['Maratha', 'Age 29–34', 'Maharashtra', 'Professional'],
  },
  {
    id: 'varmala-2091',
    name: 'Sai',
    age: 27,
    height: '5 ft 6 in',
    location: 'Mumbai, Maharashtra',
    nativePlace: 'Satara, Maharashtra',
    profession: 'Product Designer',
    education: 'B.Des',
    annualIncome: '₹10–12 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Pawar',
    familyType: 'Nuclear',
    gender: 'Bride',
    about:
      'A curious and expressive designer who enjoys art, good food and close family celebrations.',
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 88,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Modern with traditional roots',
      father: 'Entrepreneur',
      mother: 'Teacher',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Occasionally', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Kanya', nakshatra: 'Hasta', manglik: 'No' },
    preferences: ['Maratha', 'Age 28–34', 'Mumbai or Pune', 'Graduate'],
  },
  {
    id: 'varmala-2130',
    name: 'Mrunal',
    age: 30,
    height: '5 ft 5 in',
    location: 'Nashik, Maharashtra',
    nativePlace: 'Jalgaon, Maharashtra',
    profession: 'Finance Manager',
    education: 'MBA',
    annualIncome: '₹12–15 LPA',
    maritalStatus: 'Never married',
    community: 'Maratha',
    surname: 'Bhosale',
    familyType: 'Nuclear',
    gender: 'Bride',
    about:
      'A confident finance professional who values honesty, family, and a supportive modern partnership.',
    image:
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=900&q=85',
    photos: [
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=900&q=85',
    ],
    compatibility: 85,
    verified: true,
    family: {
      type: 'Nuclear family',
      values: 'Traditional',
      father: 'Government officer',
      mother: 'Homemaker',
    },
    lifestyle: { diet: 'Vegetarian', drinking: 'Does not drink', smoking: 'Does not smoke' },
    horoscope: { rashi: 'Simha', nakshatra: 'Magha', manglik: 'No' },
    preferences: ['Maratha', 'Age 31–36', 'Maharashtra', 'Postgraduate'],
  },
];

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly matchmaking = inject(MatchmakingService);
  private readonly http = inject(HttpClient);

  async getProfilesFromApi(
    filters?: Partial<ProfileSearchFilters>,
  ): Promise<MemberProfile[]> {
    const params = new URLSearchParams();
    Object.entries(filters ?? {}).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params.set(key, String(value));
      }
    });
    const profiles = await firstValueFrom(
      this.http.get<MemberProfile[]>(
        `${API_BASE_URL}/search?${params.toString()}`,
      ),
    );
    return profiles.map((profile) => this.withLocalPhotoUrls(profile));
  }

  async getPublicProfilesFromApi(
    filters?: Partial<ProfileSearchFilters>,
  ): Promise<MemberProfile[]> {
    const params = new URLSearchParams();
    Object.entries(filters ?? {}).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params.set(key, String(value));
      }
    });
    const profiles = await firstValueFrom(
      this.http.get<MemberProfile[]>(
        `${API_BASE_URL}/search/public?${params.toString()}`,
      ),
    );
    return profiles.map((profile) => this.withLocalPhotoUrls(profile));
  }

  async getPublicProfileFromApi(
    id: string,
  ): Promise<MemberProfile | undefined> {
    try {
      const profile = await firstValueFrom(
        this.http.get<MemberProfile>(
          `${API_BASE_URL}/search/public/profile/${id}`,
        ),
      );
      return this.withLocalPhotoUrls(profile);
    } catch {
      return undefined;
    }
  }

  async getPublicProfileByCode(
    profileId: string,
  ): Promise<MemberProfile | undefined> {
    const profiles = await this.getPublicProfilesFromApi({
      profileId,
    } as Partial<ProfileSearchFilters>);
    return profiles[0];
  }

  async getProfileFromApi(id: string): Promise<MemberProfile | undefined> {
    try {
      const profile = await firstValueFrom(
        this.http.get<MemberProfile>(`${API_BASE_URL}/search/profile/${id}`),
      );
      return this.withLocalPhotoUrls(profile);
    } catch {
      return undefined;
    }
  }

  async getRecommendations(
    lookingFor: MemberProfile['gender'],
  ): Promise<MemberProfile[]> {
    const profiles = await firstValueFrom(
      this.http.get<MemberProfile[]>(
        `${API_BASE_URL}/search/recommendations?lookingFor=${lookingFor}`,
      ),
    );
    return profiles.map((profile) => this.withLocalPhotoUrls(profile));
  }

  getProfiles(filters?: Partial<ProfileSearchFilters>): MemberProfile[] {
    let result = [...profiles];
    if (filters?.lookingFor) {
      result = result.filter(
        (profile) => profile.gender === filters.lookingFor,
      );
    }
    if (filters?.location) {
      const location = filters.location.toLowerCase();
      result = result.filter((profile) =>
        profile.location.toLowerCase().includes(location),
      );
    }
    if (filters?.maritalStatus) {
      result = result.filter(
        (profile) => profile.maritalStatus === filters.maritalStatus,
      );
    }
    if (filters?.heightMin) {
      result = result.filter(
        (profile) => this.heightInCm(profile.height) >= filters.heightMin!,
      );
    }
    if (filters?.heightMax) {
      result = result.filter(
        (profile) => this.heightInCm(profile.height) <= filters.heightMax!,
      );
    }
    if (filters?.surname) {
      result = result.filter((profile) =>
        profile.surname.toLowerCase().includes(filters.surname!.toLowerCase()),
      );
    }
    if (filters?.nativeVillage) {
      result = result.filter((profile) =>
        profile.nativePlace
          .toLowerCase()
          .includes(filters.nativeVillage!.toLowerCase()),
      );
    }
    if (filters?.subCommunity) {
      result = result.filter((profile) =>
        (profile.subCommunity ?? profile.community)
          .toLowerCase()
          .includes(filters.subCommunity!.toLowerCase()),
      );
    }
    if (filters?.district) {
      result = result.filter((profile) =>
        (profile.district ?? profile.nativePlace)
          .toLowerCase()
          .includes(filters.district!.toLowerCase()),
      );
    }
    if (filters?.taluka) {
      result = result.filter((profile) =>
        (profile.taluka ?? profile.nativePlace)
          .toLowerCase()
          .includes(filters.taluka!.toLowerCase()),
      );
    }
    if (filters?.annualIncome) {
      result = result.filter((profile) =>
        profile.annualIncome
          .toLowerCase()
          .includes(filters.annualIncome!.toLowerCase()),
      );
    }
    if (filters?.familyType) {
      result = result.filter(
        (profile) =>
          profile.familyType.toLowerCase() ===
          filters.familyType!.toLowerCase(),
      );
    }
    if (filters?.diet) {
      result = result.filter(
        (profile) =>
          profile.lifestyle.diet.toLowerCase() === filters.diet!.toLowerCase(),
      );
    }
    if (filters?.horoscope) {
      result = result.filter(
        (profile) =>
          profile.horoscope.rashi.toLowerCase() ===
            filters.horoscope!.toLowerCase() ||
          profile.horoscope.nakshatra.toLowerCase() ===
            filters.horoscope!.toLowerCase(),
      );
    }
    if (filters?.education) {
      result = result.filter((profile) =>
        profile.education.toLowerCase().includes(filters.education!.toLowerCase()),
      );
    }
    if (filters?.profession) {
      result = result.filter((profile) =>
        profile.profession.toLowerCase().includes(filters.profession!.toLowerCase()),
      );
    }
    if (filters?.minAge) {
      result = result.filter((profile) => profile.age >= filters.minAge!);
    }
    if (filters?.maxAge) {
      result = result.filter((profile) => profile.age <= filters.maxAge!);
    }
    return result.map((profile) => this.withCompatibility(profile));
  }

  getProfile(id: string): MemberProfile | undefined {
    const profile = profiles.find((item) => item.id === id);
    return profile ? this.withCompatibility(profile) : undefined;
  }

  getRecommendedProfiles(
    lookingFor: MemberProfile['gender'],
  ): MemberProfile[] {
    return profiles
      .filter(
        (profile) =>
          profile.gender === lookingFor &&
          this.matchmaking.calculate(profile).eligible,
      )
      .map((profile) => this.withCompatibility(profile))
      .sort((a, b) => b.compatibility - a.compatibility);
  }

  private heightInCm(height: string): number {
    const feetMatch = height.match(/(\d+)\s*ft/);
    const inchMatch = height.match(/(\d+)\s*in/);
    const feet = feetMatch ? Number(feetMatch[1]) : 0;
    const inches = inchMatch ? Number(inchMatch[1]) : 0;
    return Math.round((feet * 12 + inches) * 2.54);
  }

  private withCompatibility(profile: MemberProfile): MemberProfile {
    return {
      ...profile,
      compatibility: this.matchmaking.calculate(profile).score,
    };
  }

  private withLocalPhotoUrls(profile: MemberProfile): MemberProfile {
    const photos = (profile.photos ?? []).map((photo) =>
      photo.startsWith('/uploads/') ? `${API_ORIGIN}${photo}` : photo,
    );
    return {
      ...profile,
      image:
        profile.image.startsWith('/uploads/')
          ? `${API_ORIGIN}${profile.image}`
          : profile.image,
      photos,
    };
  }
}

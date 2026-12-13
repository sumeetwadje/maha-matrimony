import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import {
  MatchmakingResult,
  MatchmakingWeights,
} from '../models/matchmaking.models';
import { MemberProfile } from '../models/profile.models';

const WEIGHTS_KEY = 'varmala-matchmaking-weights';

const DEFAULT_WEIGHTS: MatchmakingWeights = {
  community: 20,
  age: 15,
  education: 15,
  careerAndIncome: 10,
  location: 10,
  family: 15,
  lifestyle: 10,
  horoscope: 5,
};

interface MatchmakingSubject {
  age: number;
  community: string;
  location: string;
  education: string;
  profession: string;
  annualIncome: string;
  familyType: string;
  diet: string;
  horoscope: string;
  preferredAgeMin: number;
  preferredAgeMax: number;
}

@Injectable({ providedIn: 'root' })
export class MatchmakingService {
  private readonly platformId = inject(PLATFORM_ID);
  private weights = this.loadWeights();

  getWeights(): MatchmakingWeights {
    return { ...this.weights };
  }

  setWeights(weights: MatchmakingWeights): void {
    this.weights = { ...weights };
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(WEIGHTS_KEY, JSON.stringify(this.weights));
    }
  }

  calculate(candidate: MemberProfile): MatchmakingResult {
    const subject = this.subjectFor(candidate.gender);
    const breakdown: MatchmakingResult['breakdown'] = {
      community: this.matchCommunity(candidate, subject),
      age: this.matchAge(candidate, subject),
      education: this.matchEducation(candidate, subject),
      careerAndIncome: this.matchCareer(candidate, subject),
      location: this.matchLocation(candidate, subject),
      family: this.matchFamily(candidate, subject),
      lifestyle: this.matchLifestyle(candidate, subject),
      horoscope: this.matchHoroscope(candidate, subject),
    };

    const score = Object.values(breakdown).reduce(
      (total, value) => total + value,
      0,
    );

    return {
      score: Math.round(score),
      eligible: this.isEligible(candidate, subject),
      breakdown,
    };
  }

  private isEligible(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): boolean {
    const ageEligible =
      candidate.age >= subject.preferredAgeMin &&
      candidate.age <= subject.preferredAgeMax;
    const communityEligible =
      candidate.community.toLowerCase() ===
      subject.community.toLowerCase();
    const locationEligible =
      candidate.location.toLowerCase().includes('maharashtra') ||
      candidate.location.toLowerCase().includes(subject.location.toLowerCase());
    const candidatePreferenceEligible =
      candidate.preferences.some((preference) =>
        preference.toLowerCase().includes('maratha'),
      ) &&
      this.candidatePreferenceAgeMatches(candidate, subject);

    return (
      ageEligible &&
      communityEligible &&
      locationEligible &&
      candidatePreferenceEligible &&
      candidate.maritalStatus === 'Never married'
    );
  }

  private matchCommunity(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    return candidate.community.toLowerCase() ===
      subject.community.toLowerCase()
      ? this.weights.community
      : 0;
  }

  private matchAge(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    if (
      candidate.age >= subject.preferredAgeMin &&
      candidate.age <= subject.preferredAgeMax
    ) {
      return this.weights.age;
    }
    const distance = Math.min(
      Math.abs(candidate.age - subject.preferredAgeMin),
      Math.abs(candidate.age - subject.preferredAgeMax),
    );
    return Math.max(0, this.weights.age - distance * 3);
  }

  private matchEducation(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    const candidateEducation = candidate.education.toLowerCase();
    const subjectEducation = subject.education.toLowerCase();
    if (
      candidateEducation.includes('m.') ||
      candidateEducation.includes('mba') ||
      candidateEducation.includes('md') ||
      candidateEducation.includes('b.e') ||
      candidateEducation.includes('b.arch')
    ) {
      return subjectEducation.includes('m.')
        ? this.weights.education
        : Math.round(this.weights.education * 0.8);
    }
    return Math.round(this.weights.education * 0.5);
  }

  private matchCareer(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    const profession = candidate.profession.toLowerCase();
    const careerMatch =
      profession.includes(subject.profession.toLowerCase()) ||
      subject.profession.toLowerCase().includes('engineer') ||
      profession.includes('engineer') ||
      profession.includes('entrepreneur');
    return careerMatch
      ? this.weights.careerAndIncome
      : Math.round(this.weights.careerAndIncome * 0.5);
  }

  private matchLocation(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    const candidateLocation = candidate.location.toLowerCase();
    return candidateLocation.includes(subject.location.toLowerCase()) ||
      candidateLocation.includes('maharashtra')
      ? this.weights.location
      : Math.round(this.weights.location * 0.5);
  }

  private matchFamily(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    return candidate.familyType.toLowerCase() ===
      subject.familyType.toLowerCase()
      ? this.weights.family
      : Math.round(this.weights.family * 0.7);
  }

  private matchLifestyle(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    return candidate.lifestyle.diet.toLowerCase() ===
      subject.diet.toLowerCase()
      ? this.weights.lifestyle
      : Math.round(this.weights.lifestyle * 0.5);
  }

  private matchHoroscope(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): number {
    return candidate.horoscope.manglik.toLowerCase() ===
      subject.horoscope.toLowerCase()
      ? this.weights.horoscope
      : 0;
  }

  private candidatePreferenceAgeMatches(
    candidate: MemberProfile,
    subject: MatchmakingSubject,
  ): boolean {
    const agePreference = candidate.preferences.find((preference) =>
      preference.toLowerCase().includes('age'),
    );
    if (!agePreference) {
      return true;
    }

    const numbers = agePreference.match(/\d+/g)?.map(Number) ?? [];
    if (numbers.length < 2) {
      return true;
    }
    return subject.age >= numbers[0] && subject.age <= numbers[1];
  }

  private subjectFor(gender: MemberProfile['gender']): MatchmakingSubject {
    if (gender === 'Groom') {
      return {
        age: 29,
        community: 'Maratha',
        location: 'Pune',
        education: 'M.Arch',
        profession: 'Architect',
        annualIncome: '₹12–15 LPA',
        familyType: 'Nuclear',
        diet: 'Vegetarian',
        horoscope: 'No',
        preferredAgeMin: 28,
        preferredAgeMax: 34,
      };
    }

    return {
      age: 31,
      community: 'Maratha',
      location: 'Mumbai',
      education: 'MBA',
      profession: 'Entrepreneur',
      annualIncome: '₹20–25 LPA',
      familyType: 'Nuclear',
      diet: 'Vegetarian',
      horoscope: 'No',
      preferredAgeMin: 28,
      preferredAgeMax: 34,
    };
  }

  private loadWeights(): MatchmakingWeights {
    if (!isPlatformBrowser(this.platformId)) {
      return { ...DEFAULT_WEIGHTS };
    }
    try {
      const stored = localStorage.getItem(WEIGHTS_KEY);
      return stored
        ? ({ ...DEFAULT_WEIGHTS, ...JSON.parse(stored) } as MatchmakingWeights)
        : { ...DEFAULT_WEIGHTS };
    } catch {
      return { ...DEFAULT_WEIGHTS };
    }
  }
}

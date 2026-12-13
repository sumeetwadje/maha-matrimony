import { TestBed } from '@angular/core/testing';

import { MemberProfile } from '../models/profile.models';
import { MatchmakingService } from './matchmaking.service';

describe('MatchmakingService', () => {
  let service: MatchmakingService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(MatchmakingService);
  });

  it('calculates a compatible profile score', () => {
    const candidate: MemberProfile = {
      id: 'candidate',
      name: 'Sanket',
      age: 31,
      height: '5 ft 10 in',
      location: 'Mumbai, Maharashtra',
      nativePlace: 'Satara, Maharashtra',
      profession: 'Entrepreneur',
      education: 'MBA',
      annualIncome: '₹20–25 LPA',
      maritalStatus: 'Never married',
      familyType: 'Nuclear',
      lifestyle: {
        diet: 'Vegetarian',
        drinking: 'Does not drink',
        smoking: 'Does not smoke',
      },
      community: 'Maratha',
      surname: 'Patil',
      about: '',
      gender: 'Groom',
      image: '',
      photos: [],
      compatibility: 0,
      verified: true,
      family: {
        type: 'Nuclear family',
        values: 'Traditional',
        father: '',
        mother: '',
      },
      horoscope: {
        rashi: 'Vrishabha',
        nakshatra: 'Rohini',
        manglik: 'No',
      },
      preferences: ['Maratha', 'Age 25–30', 'Pune or Mumbai'],
    };

    const result = service.calculate(candidate);

    expect(result.eligible).toBeTrue();
    expect(result.score).toBeGreaterThan(80);
  });
});

import { TestBed } from '@angular/core/testing';

import { ProfileActionService } from './profile-action.service';

describe('ProfileActionService', () => {
  let service: ProfileActionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfileActionService);
  });

  it('persists profile actions', () => {
    service.expressInterest('profile-1');
    service.toggleShortlist('profile-1');
    service.block('profile-2');

    expect(service.isInterestSent('profile-1')).toBeTrue();
    expect(service.isShortlisted('profile-1')).toBeTrue();
    expect(service.isBlocked('profile-2')).toBeTrue();
    expect(localStorage.getItem('varmala-profile-actions')).toBeTruthy();
  });
});

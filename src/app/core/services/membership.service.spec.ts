import { TestBed } from '@angular/core/testing';

import { MembershipService } from './membership.service';

describe('MembershipService', () => {
  let service: MembershipService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(MembershipService);
  });

  it('persists selected plan entitlements', () => {
    service.selectPlan('Premium');

    expect(service.selectedPlan()).toBe('Premium');
    expect(service.canUse('messaging')).toBeTrue();
    expect(localStorage.getItem('varmala-membership-plan')).toBe('Premium');
  });
});

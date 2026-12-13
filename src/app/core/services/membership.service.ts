import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type MembershipPlan = 'Free' | 'Gold' | 'Premium';

const MEMBERSHIP_KEY = 'varmala-membership-plan';

const ENTITLEMENTS: Record<
  MembershipPlan,
  {
    advancedFilters: boolean;
    unlimitedInterests: boolean;
    messaging: boolean;
    priorityMatchmaking: boolean;
  }
> = {
  Free: {
    advancedFilters: false,
    unlimitedInterests: false,
    messaging: false,
    priorityMatchmaking: false,
  },
  Gold: {
    advancedFilters: true,
    unlimitedInterests: true,
    messaging: false,
    priorityMatchmaking: false,
  },
  Premium: {
    advancedFilters: true,
    unlimitedInterests: true,
    messaging: true,
    priorityMatchmaking: true,
  },
};

@Injectable({ providedIn: 'root' })
export class MembershipService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly selectedPlan = signal<MembershipPlan>(this.loadPlan());

  selectPlan(plan: MembershipPlan): void {
    this.selectedPlan.set(plan);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(MEMBERSHIP_KEY, plan);
    }
  }

  canUse(feature: keyof (typeof ENTITLEMENTS)['Free']): boolean {
    return ENTITLEMENTS[this.selectedPlan()][feature];
  }

  private loadPlan(): MembershipPlan {
    if (!isPlatformBrowser(this.platformId)) {
      return 'Free';
    }
    const stored = localStorage.getItem(MEMBERSHIP_KEY);
    return stored === 'Gold' || stored === 'Premium' ? stored : 'Free';
  }
}

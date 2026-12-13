import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const ACTIONS_KEY = 'varmala-profile-actions';

interface ProfileActionState {
  interestsSent: string[];
  shortlisted: string[];
  reported: string[];
  blocked: string[];
}

const EMPTY_STATE: ProfileActionState = {
  interestsSent: [],
  shortlisted: [],
  reported: [],
  blocked: [],
};

@Injectable({ providedIn: 'root' })
export class ProfileActionService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly state = signal<ProfileActionState>(this.loadState());

  expressInterest(profileId: string): void {
    this.updateState((state) => ({
      ...state,
      interestsSent: this.withUnique(state.interestsSent, profileId),
    }));
  }

  toggleShortlist(profileId: string): void {
    this.updateState((state) => ({
      ...state,
      shortlisted: state.shortlisted.includes(profileId)
        ? state.shortlisted.filter((id) => id !== profileId)
        : this.withUnique(state.shortlisted, profileId),
    }));
  }

  report(profileId: string): void {
    this.updateState((state) => ({
      ...state,
      reported: this.withUnique(state.reported, profileId),
    }));
  }

  block(profileId: string): void {
    this.updateState((state) => ({
      ...state,
      blocked: this.withUnique(state.blocked, profileId),
    }));
  }

  isInterestSent(profileId: string): boolean {
    return this.state().interestsSent.includes(profileId);
  }

  isShortlisted(profileId: string): boolean {
    return this.state().shortlisted.includes(profileId);
  }

  isReported(profileId: string): boolean {
    return this.state().reported.includes(profileId);
  }

  isBlocked(profileId: string): boolean {
    return this.state().blocked.includes(profileId);
  }

  private updateState(
    updater: (state: ProfileActionState) => ProfileActionState,
  ): void {
    const nextState = updater(this.state());
    this.state.set(nextState);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(ACTIONS_KEY, JSON.stringify(nextState));
    }
  }

  private loadState(): ProfileActionState {
    if (!isPlatformBrowser(this.platformId)) {
      return { ...EMPTY_STATE };
    }
    try {
      const stored = localStorage.getItem(ACTIONS_KEY);
      return stored
        ? ({ ...EMPTY_STATE, ...JSON.parse(stored) } as ProfileActionState)
        : { ...EMPTY_STATE };
    } catch {
      return { ...EMPTY_STATE };
    }
  }

  private withUnique(items: string[], item: string): string[] {
    return items.includes(item) ? items : [...items, item];
  }
}

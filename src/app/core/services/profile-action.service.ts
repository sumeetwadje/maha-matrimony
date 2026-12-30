import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';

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
  private readonly http = inject(HttpClient);
  readonly state = signal<ProfileActionState>(this.loadState());

  expressInterest(profileId: string): void {
    void this.applyAction(profileId, 'interest', true);
  }

  toggleShortlist(profileId: string): void {
    const isShortlisted = this.isShortlisted(profileId);
    void this.applyAction(profileId, 'shortlist', !isShortlisted);
  }

  report(profileId: string): void {
    void this.applyAction(profileId, 'report', true);
  }

  block(profileId: string): void {
    void this.applyAction(profileId, 'block', true);
  }

  async loadStateFromApi(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const state = await firstValueFrom(
        this.http.get<ProfileActionState>(
          `${API_BASE_URL}/member-actions/state`,
        ),
      );
      this.state.set({ ...EMPTY_STATE, ...state });
      localStorage.setItem(ACTIONS_KEY, JSON.stringify(this.state()));
    } catch {
      // Keep local state as a fallback.
    }
  }

  private async applyAction(
    profileId: string,
    type: 'interest' | 'shortlist' | 'report' | 'block',
    active: boolean,
  ): Promise<void> {
    const previous = this.state();
    this.updateState((state) => {
      const key =
        type === 'interest'
          ? 'interestsSent'
          : type === 'shortlist'
            ? 'shortlisted'
            : type === 'report'
              ? 'reported'
              : 'blocked';
      const items = state[key];
      return {
        ...state,
        [key]: active
          ? this.withUnique(items, profileId)
          : items.filter((id) => id !== profileId),
      };
    });

    try {
      if (active) {
        await firstValueFrom(
          this.http.post(`${API_BASE_URL}/member-actions`, {
            targetProfileId: profileId,
            type,
          }),
        );
      } else {
        await firstValueFrom(
          this.http.delete(
            `${API_BASE_URL}/member-actions/${profileId}/${type}`,
          ),
        );
      }
    } catch {
      this.state.set(previous);
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(ACTIONS_KEY, JSON.stringify(previous));
      }
    }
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

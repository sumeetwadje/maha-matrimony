import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MemberProfile } from '../../core/models/profile.models';
import { ProfileService } from '../../core/services/profile.service';
import { ProfileActionService } from '../../core/services/profile-action.service';

@Component({
  selector: 'app-profile-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile-details.component.html',
  styleUrl: './profile-details.component.scss',
})
export class ProfileDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly profileService = inject(ProfileService);
  private readonly profileActions = inject(ProfileActionService);

  readonly profile = signal<MemberProfile | undefined>(undefined);
  readonly selectedPhoto = signal('');
  readonly actionMessage = signal('');
  readonly publicMode = signal(false);

  constructor() {
    void this.profileActions.loadStateFromApi();
    this.publicMode.set(this.route.snapshot.data['publicMode'] === true);
    const profileId = this.route.snapshot.paramMap.get('profileId');
    if (profileId) {
      const profileRequest = this.publicMode()
        ? this.profileService.getPublicProfileFromApi(profileId)
        : this.profileService.getProfileFromApi(profileId);
      void profileRequest.then((profile) => {
        this.profile.set(profile);
        if (profile) {
          this.selectedPhoto.set(profile.photos[0]);
        }
      });
    }
  }

  selectPhoto(photo: string): void {
    this.selectedPhoto.set(photo);
  }

  expressInterest(): void {
    const profile = this.profile();
    if (!profile) {
      return;
    }
    this.profileActions.expressInterest(profile.id);
    this.actionMessage.set('Interest sent successfully.');
  }

  shortlist(): void {
    const profile = this.profile();
    if (!profile) {
      return;
    }
    const wasShortlisted = this.profileActions.isShortlisted(profile.id);
    this.profileActions.toggleShortlist(profile.id);
    this.actionMessage.set(
      wasShortlisted
        ? 'Profile removed from your shortlist.'
        : 'Profile added to your shortlist.',
    );
  }

  reportProfile(): void {
    const profile = this.profile();
    if (!profile) {
      return;
    }
    this.profileActions.report(profile.id);
    this.actionMessage.set('Profile reported for review.');
  }

  blockProfile(): void {
    const profile = this.profile();
    if (!profile) {
      return;
    }
    this.profileActions.block(profile.id);
    this.actionMessage.set('Profile blocked.');
  }

  isInterestSent(): boolean {
    const profile = this.profile();
    return profile
      ? this.profileActions.isInterestSent(profile.id)
      : false;
  }

  isShortlisted(): boolean {
    const profile = this.profile();
    return profile
      ? this.profileActions.isShortlisted(profile.id)
      : false;
  }

  isBlocked(): boolean {
    const profile = this.profile();
    return profile ? this.profileActions.isBlocked(profile.id) : false;
  }
}

import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { MemberProfile } from '../../core/models/profile.models';
import { MembershipPlan, MembershipService } from '../../core/services/membership.service';
import { ProfileActionService } from '../../core/services/profile-action.service';
import { ProfileService } from '../../core/services/profile.service';
import { API_BASE_URL } from '../../core/config/api.config';

type MemberPage =
  | 'recommended-matches'
  | 'shortlisted'
  | 'interests-sent'
  | 'interests-received'
  | 'messaging'
  | 'notifications'
  | 'membership'
  | 'settings';

interface Conversation {
  id: string;
  participant?: {
    id: string;
    name: string;
    photos: string[];
  };
  lastMessage?: {
    body: string;
  } | null;
}

interface Message {
  id: string;
  conversationId: string;
  senderProfileId: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

@Component({
  selector: 'app-member-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './member-page.component.html',
  styleUrl: './member-page.component.scss',
})
export class MemberPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly profileService = inject(ProfileService);
  private readonly profileActions = inject(ProfileActionService);
  private readonly membership = inject(MembershipService);
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  readonly page = signal<MemberPage>(
    (this.route.snapshot.data['page'] as MemberPage) ??
      'recommended-matches',
  );
  readonly profiles = this.profileService.getRecommendedProfiles('Groom');
  readonly plans: MembershipPlan[] = ['Free', 'Gold', 'Premium'];
  readonly statusMessage = signal('');
  readonly selectedConversation = signal('Rahul');
  readonly selectedPlan = this.membership.selectedPlan;
  readonly settingsSaved = signal(false);
  readonly settingsName = signal('');
  readonly settingsEmail = signal('');
  readonly conversations = signal<Conversation[]>([]);
  readonly messages = signal<Message[]>([]);
  readonly messageText = signal('');
  readonly publicMode = signal(false);
  readonly profileId = signal(
    isPlatformBrowser(this.platformId)
      ? sessionStorage.getItem('varmala-profile-id') ?? ''
      : '',
  );

  readonly titles: Record<MemberPage, { title: string; subtitle: string }> = {
    'recommended-matches': {
      title: 'Recommended matches',
      subtitle: 'Profiles selected from your preferences and community details.',
    },
    shortlisted: {
      title: 'Shortlisted profiles',
      subtitle: 'Profiles you have saved for a closer look.',
    },
    'interests-sent': {
      title: 'Interests sent',
      subtitle: 'Track the profiles you have expressed interest in.',
    },
    'interests-received': {
      title: 'Interests received',
      subtitle: 'Review members who have expressed interest in your profile.',
    },
    messaging: {
      title: 'Messages',
      subtitle: 'Continue private conversations with members.',
    },
    notifications: {
      title: 'Notifications',
      subtitle: 'Stay updated on interests, profile views and match suggestions.',
    },
    membership: {
      title: 'Membership',
      subtitle: 'Manage your plan and unlock enhanced matchmaking tools.',
    },
    settings: {
      title: 'Account settings',
      subtitle: 'Manage your profile, privacy and account preferences.',
    },
  };

  constructor() {
    void this.loadSettings();
    void this.loadConversations();
    this.publicMode.set(this.route.snapshot.data['publicMode'] === true);
  }

  get title(): string {
    return this.titles[this.page()].title;
  }

  get subtitle(): string {
    return this.titles[this.page()].subtitle;
  }

  get shortlistedProfiles(): MemberProfile[] {
    return this.profiles.filter((profile) =>
      this.profileActions.isShortlisted(profile.id),
    );
  }

  get sentProfiles(): MemberProfile[] {
    return this.profiles.filter((profile) =>
      this.profileActions.isInterestSent(profile.id),
    );
  }

  setStatus(message: string): void {
    this.statusMessage.set(message);
  }

  async selectConversation(name: string): Promise<void> {
    const conversation = this.conversations().find(
      (item) => item.participant?.name === name,
    );
    if (!conversation) {
      this.selectedConversation.set(name);
      return;
    }
    this.selectedConversation.set(name);
    await this.loadMessages(conversation.id);
  }

  async sendMessage(): Promise<void> {
    const body = this.messageText().trim();
    const conversation = this.conversations().find(
      (item) => item.participant?.name === this.selectedConversation(),
    );
    if (!body || !conversation) {
      return;
    }
    const message = await firstValueFrom(
      this.http.post<Message>(
        `${API_BASE_URL}/messaging/conversations/${conversation.id}/messages`,
        { body },
      ),
    );
    this.messages.update((items) => [...items, message]);
    this.messageText.set('');
  }

  setMessageText(value: string): void {
    this.messageText.set(value);
  }

  async loadConversations(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const conversations = await firstValueFrom(
        this.http.get<Conversation[]>(
          `${API_BASE_URL}/messaging/conversations`,
        ),
      );
      this.conversations.set(conversations);
      if (conversations.length > 0) {
        this.selectedConversation.set(
          conversations[0].participant?.name ?? 'Conversation',
        );
        await this.loadMessages(conversations[0].id);
      }
    } catch {
      this.conversations.set([]);
    }
  }

  private async loadMessages(conversationId: string): Promise<void> {
    try {
      this.messages.set(
        await firstValueFrom(
          this.http.get<Message[]>(
            `${API_BASE_URL}/messaging/conversations/${conversationId}/messages`,
          ),
        ),
      );
    } catch {
      this.messages.set([]);
    }
  }

  selectPlan(plan: MembershipPlan): void {
    this.membership.selectPlan(plan);
  }

  async saveSettings(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const profileId = sessionStorage.getItem('varmala-profile-id');
    if (!profileId) {
      return;
    }
    await firstValueFrom(
      this.http.patch(`${API_BASE_URL}/profiles/${profileId}`, {
        name: this.settingsName(),
        email: this.settingsEmail() || null,
      }),
    );
    this.settingsSaved.set(true);
  }

  setSettingsName(value: string): void {
    this.settingsName.set(value);
  }

  setSettingsEmail(value: string): void {
    this.settingsEmail.set(value);
  }

  private async loadSettings(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const profileId = sessionStorage.getItem('varmala-profile-id');
    if (!profileId) {
      return;
    }
    try {
      const profile = await firstValueFrom(
        this.http.get<{
          name: string;
          user: { email: string | null };
          photos: string[];
        }>(`${API_BASE_URL}/profiles/${profileId}`),
      );
      this.settingsName.set(profile.name);
      this.settingsEmail.set(profile.user.email ?? '');
    } catch {
      // Keep settings fields empty when profile lookup is unavailable.
    }
  }
}

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/config/api.config';

type AdminPage =
  | 'dashboard'
  | 'users'
  | 'verification'
  | 'communities'
  | 'payments'
  | 'cms'
  | 'reports'
  | 'audit-logs';

interface AdminUser {
  id: number | string;
  name: string;
  email: string;
  role: 'Member' | 'Premium member';
  status: 'Active' | 'Suspended';
  joined: string;
}

interface VerificationProfile {
  id: number | string;
  name: string;
  profileType: 'Bride' | 'Groom';
  submitted: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface Community {
  id: number;
  name: string;
  members: number;
  status: 'Active' | 'Hidden';
}

interface Payment {
  id: string;
  member: string;
  plan: string;
  amount: string;
  status: 'Paid' | 'Refunded';
  date: string;
}

interface CmsItem {
  id: number;
  title: string;
  section: string;
  status: 'Published' | 'Draft';
  updated: string;
}

interface Report {
  id: number | string;
  reportedProfile: string;
  reason: string;
  reporter: string;
  status: 'Open' | 'Resolved';
}

interface AuditEntry {
  id: number;
  action: string;
  actor: string;
  target: string;
  date: string;
}

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-panel.component.html',
  styleUrl: './admin-panel.component.scss',
})
export class AdminPanelComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  readonly page = (this.route.snapshot.data['page'] ??
    'dashboard') as AdminPage;
  readonly pageTitle =
    (this.route.snapshot.data['title'] as string | undefined) ??
    'Admin Dashboard';
  readonly pageDescription =
    (this.route.snapshot.data['description'] as string | undefined) ??
    'Monitor the Varmala platform and manage key operations.';
  readonly mobileMenuOpen = signal(false);
  readonly searchQuery = signal('');
  readonly dashboardStats = signal<Record<string, number>>({});

  readonly users = signal<AdminUser[]>([
    {
      id: 1,
      name: 'Prajakta Deshmukh',
      email: 'prajakta@example.com',
      role: 'Premium member',
      status: 'Active',
      joined: '12 Dec 2026',
    },
    {
      id: 2,
      name: 'Rahul Patil',
      email: 'rahul@example.com',
      role: 'Member',
      status: 'Active',
      joined: '10 Dec 2026',
    },
    {
      id: 3,
      name: 'Sneha Kulkarni',
      email: 'sneha@example.com',
      role: 'Member',
      status: 'Suspended',
      joined: '08 Dec 2026',
    },
  ]);

  readonly verificationQueue = signal<VerificationProfile[]>([
    {
      id: 1,
      name: 'Anjali Pawar',
      profileType: 'Bride',
      submitted: '12 Dec 2026',
      status: 'Pending',
    },
    {
      id: 2,
      name: 'Sanket Jadhav',
      profileType: 'Groom',
      submitted: '11 Dec 2026',
      status: 'Pending',
    },
    {
      id: 3,
      name: 'Madhuri More',
      profileType: 'Bride',
      submitted: '10 Dec 2026',
      status: 'Approved',
    },
  ]);

  readonly communities = signal<Community[]>([
    {
      id: 1,
      name: '96 Kuli Maratha',
      members: 1248,
      status: 'Active',
    },
    {
      id: 2,
      name: 'Maratha',
      members: 875,
      status: 'Active',
    },
    {
      id: 3,
      name: 'Kunbi Maratha',
      members: 342,
      status: 'Hidden',
    },
  ]);

  readonly payments = signal<Payment[]>([
    {
      id: 'PAY-1048',
      member: 'Prajakta Deshmukh',
      plan: 'Premium annual',
      amount: '₹5,999',
      status: 'Paid',
      date: '12 Dec 2026',
    },
    {
      id: 'PAY-1047',
      member: 'Rahul Patil',
      plan: 'Premium monthly',
      amount: '₹799',
      status: 'Paid',
      date: '11 Dec 2026',
    },
    {
      id: 'PAY-1046',
      member: 'Sneha Kulkarni',
      plan: 'Premium monthly',
      amount: '₹799',
      status: 'Refunded',
      date: '08 Dec 2026',
    },
  ]);

  readonly cmsItems = signal<CmsItem[]>([
    {
      id: 1,
      title: 'About Varmala',
      section: 'About page',
      status: 'Published',
      updated: '12 Dec 2026',
    },
    {
      id: 2,
      title: 'How it works',
      section: 'Public info',
      status: 'Published',
      updated: '10 Dec 2026',
    },
    {
      id: 3,
      title: 'Membership plans',
      section: 'Membership',
      status: 'Draft',
      updated: '09 Dec 2026',
    },
  ]);

  readonly reports = signal<Report[]>([
    {
      id: 1,
      reportedProfile: 'Profile VM-2481',
      reason: 'Incorrect information',
      reporter: 'Member VM-1208',
      status: 'Open',
    },
    {
      id: 2,
      reportedProfile: 'Profile VM-2374',
      reason: 'Inappropriate photograph',
      reporter: 'Member VM-1192',
      status: 'Resolved',
    },
  ]);

  readonly auditLogs = signal<AuditEntry[]>([
    {
      id: 1,
      action: 'Approved profile verification',
      actor: 'Admin',
      target: 'Madhuri More',
      date: '12 Dec 2026 · 10:42',
    },
    {
      id: 2,
      action: 'Suspended member account',
      actor: 'Admin',
      target: 'Sneha Kulkarni',
      date: '10 Dec 2026 · 16:18',
    },
    {
      id: 3,
      action: 'Published CMS content',
      actor: 'Content editor',
      target: 'How it works',
      date: '10 Dec 2026 · 11:05',
    },
  ]);

  constructor() {
    void this.loadAdminData();
  }

  async loadAdminData(): Promise<void> {
    try {
      const [dashboard, users, verification, reports] = await Promise.all([
        firstValueFrom(this.http.get<Record<string, number>>(`${API_BASE_URL}/admin/dashboard`)),
        firstValueFrom(this.http.get<AdminUser[]>(`${API_BASE_URL}/admin/users`)),
        firstValueFrom(this.http.get<VerificationProfile[]>(`${API_BASE_URL}/admin/verification`)),
        firstValueFrom(this.http.get<Report[]>(`${API_BASE_URL}/admin/reports`)),
      ]);
      this.dashboardStats.set(dashboard);
      this.users.set(users);
      this.verificationQueue.set(verification);
      this.reports.set(reports);
    } catch {
      // Keep demo data fallback for unavailable admin APIs.
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  matchesSearch(...values: (string | number)[]): boolean {
    const query = this.searchQuery().trim().toLowerCase();
    return (
      !query ||
      values.some((value) =>
        String(value).toLowerCase().includes(query),
      )
    );
  }

  toggleUserStatus(id: number | string): void {
    this.users.update((users) =>
      users.map((user) =>
        user.id === id
          ? {
              ...user,
              status:
                user.status === 'Active' ? 'Suspended' : 'Active',
            }
          : user,
      ),
    );
  }

  setVerificationStatus(
    id: number | string,
    status: 'Approved' | 'Rejected',
  ): void {
    const profileId = String(id);
    void firstValueFrom(
      this.http.patch(
        `${API_BASE_URL}/admin/verification/${profileId}`,
        { status: status.toUpperCase() },
      ),
    );
    this.verificationQueue.update((profiles) =>
      profiles.map((profile) =>
        profile.id === id ? { ...profile, status } : profile,
      ),
    );
  }

  toggleCommunityStatus(id: number): void {
    this.communities.update((communities) =>
      communities.map((community) =>
        community.id === id
          ? {
              ...community,
              status:
                community.status === 'Active' ? 'Hidden' : 'Active',
            }
          : community,
      ),
    );
  }

  toggleCmsStatus(id: number): void {
    this.cmsItems.update((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Published' ? 'Draft' : 'Published',
            }
          : item,
      ),
    );
  }

  resolveReport(id: number | string): void {
    this.reports.update((reports) =>
      reports.map((report) =>
        report.id === id ? { ...report, status: 'Resolved' } : report,
      ),
    );
  }

  logout(): void {
    localStorage.removeItem('varmala-auth');
    sessionStorage.removeItem('varmala-auth');
    void this.router.navigate(['/auth/login']);
  }
}

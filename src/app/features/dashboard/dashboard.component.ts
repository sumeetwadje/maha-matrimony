import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ProfileService } from '../../core/services/profile.service';
import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type Language = 'en' | 'mr';

type TranslationKey =
  | 'dashboard'
  | 'searchProfiles'
  | 'recommendedMatches'
  | 'shortlisted'
  | 'interests'
  | 'messages'
  | 'membership'
  | 'settings'
  | 'notifications'
  | 'logout'
  | 'welcome'
  | 'welcomeText'
  | 'completeProfile'
  | 'completeProfileText'
  | 'completeNow'
  | 'profileStrength'
  | 'profileStrengthText'
  | 'today'
  | 'newMatches'
  | 'interestsReceived'
  | 'profileViews'
  | 'recommendedForYou'
  | 'recommendedText'
  | 'viewAll'
  | 'verified'
  | 'viewProfile'
  | 'shortlist'
  | 'expressInterest'
  | 'quickActions'
  | 'searchMatches'
  | 'searchMatchesText'
  | 'updateProfile'
  | 'updateProfileText'
  | 'upgradePlan'
  | 'upgradePlanText'
  | 'activity'
  | 'newInterest'
  | 'profileViewed'
  | 'matchSuggestion'
  | 'hoursAgo'
  | 'daysAgo'
  | 'memberSince'
  | 'premiumMember'
  | 'freeMember';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    dashboard: 'Dashboard',
    searchProfiles: 'Search profiles',
    recommendedMatches: 'Recommended matches',
    shortlisted: 'Shortlisted',
    interests: 'Interests',
    messages: 'Messages',
    membership: 'Membership',
    settings: 'Settings',
    notifications: 'Notifications',
    logout: 'Log out',
    welcome: 'Namaste, Prajakta',
    welcomeText:
      'Your meaningful matchmaking journey continues here.',
    completeProfile: 'Complete your profile',
    completeProfileText:
      'A complete profile receives more relevant matches and responses.',
    completeNow: 'Complete now',
    profileStrength: 'Profile strength',
    profileStrengthText:
      'Add photographs and partner preferences to reach 100%.',
    today: 'Today',
    newMatches: 'New matches',
    interestsReceived: 'Interests received',
    profileViews: 'Profile views',
    recommendedForYou: 'Recommended for you',
    recommendedText:
      'Profiles selected from your preferences and community details.',
    viewAll: 'View all',
    verified: 'Verified',
    viewProfile: 'View profile',
    shortlist: 'Shortlist',
    expressInterest: 'Express interest',
    quickActions: 'Quick actions',
    searchMatches: 'Search matches',
    searchMatchesText: 'Explore profiles with detailed filters.',
    updateProfile: 'Update profile',
    updateProfileText: 'Keep your information current.',
    upgradePlan: 'Upgrade plan',
    upgradePlanText: 'Unlock enhanced communication.',
    activity: 'Recent activity',
    newInterest: 'New interest received',
    profileViewed: 'Your profile was viewed',
    matchSuggestion: 'New match suggestion',
    hoursAgo: 'hours ago',
    daysAgo: 'days ago',
    memberSince: 'Member since',
    premiumMember: 'Premium member',
    freeMember: 'Free member',
  },
  mr: {
    dashboard: 'डॅशबोर्ड',
    searchProfiles: 'प्रोफाइल शोधा',
    recommendedMatches: 'सुचवलेली जोडणी',
    shortlisted: 'शॉर्टलिस्ट',
    interests: 'स्वारस्य',
    messages: 'संदेश',
    membership: 'सदस्यत्व',
    settings: 'सेटिंग्ज',
    notifications: 'सूचना',
    logout: 'लॉग आउट',
    welcome: 'नमस्कार, प्राजक्ता',
    welcomeText: 'आपला अर्थपूर्ण विवाह प्रवास येथे सुरू राहतो.',
    completeProfile: 'प्रोफाइल पूर्ण करा',
    completeProfileText:
      'पूर्ण प्रोफाइलला अधिक योग्य जोडणी आणि प्रतिसाद मिळतात.',
    completeNow: 'आता पूर्ण करा',
    profileStrength: 'प्रोफाइलची पूर्णता',
    profileStrengthText:
      '१००% करण्यासाठी फोटो आणि जोडीदार पसंती भरा.',
    today: 'आज',
    newMatches: 'नवीन जोडणी',
    interestsReceived: 'मिळालेले स्वारस्य',
    profileViews: 'प्रोफाइल व्ह्यू',
    recommendedForYou: 'आपल्यासाठी सुचवलेले',
    recommendedText:
      'आपल्या पसंती आणि समुदाय माहितीवरून निवडलेली प्रोफाइल.',
    viewAll: 'सर्व पहा',
    verified: 'सत्यापित',
    viewProfile: 'प्रोफाइल पहा',
    shortlist: 'शॉर्टलिस्ट',
    expressInterest: 'स्वारस्य व्यक्त करा',
    quickActions: 'जलद कृती',
    searchMatches: 'जोडी शोधा',
    searchMatchesText: 'तपशीलवार फिल्टरसह प्रोफाइल पहा.',
    updateProfile: 'प्रोफाइल बदला',
    updateProfileText: 'आपली माहिती अद्ययावत ठेवा.',
    upgradePlan: 'प्लॅन अपग्रेड करा',
    upgradePlanText: 'अधिक संवाद सुविधा अनलॉक करा.',
    activity: 'अलीकडील गतिविधी',
    newInterest: 'नवीन स्वारस्य मिळाले',
    profileViewed: 'आपले प्रोफाइल पाहिले',
    matchSuggestion: 'नवीन जोडणी सूचना',
    hoursAgo: 'तासांपूर्वी',
    daysAgo: 'दिवसांपूर्वी',
    memberSince: 'सदस्य पासून',
    premiumMember: 'प्रीमियम सदस्य',
    freeMember: 'मोफत सदस्य',
  },
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly profileService = inject(ProfileService);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly mobileMenuOpen = signal(false);
  readonly profileStrength = 72;

  readonly matches = this.profileService
    .getRecommendedProfiles('Groom')
    .slice(0, 3);

  t(key: TranslationKey): string {
    return this.languageService.translate(`dashboard.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('varmala-auth');
      sessionStorage.removeItem('varmala-auth');
    }
    void this.router.navigate(['/auth/login']);
  }
}

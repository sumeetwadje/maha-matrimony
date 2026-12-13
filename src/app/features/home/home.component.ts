import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type Language = 'en' | 'mr';

type TranslationKey =
  | 'home'
  | 'findBride'
  | 'findGroom'
  | 'about'
  | 'howItWorks'
  | 'login'
  | 'register'
  | 'heroEyebrow'
  | 'heroTitle'
  | 'heroText'
  | 'lookingFor'
  | 'bride'
  | 'groom'
  | 'ageRange'
  | 'to'
  | 'location'
  | 'locationPlaceholder'
  | 'searchMatches'
  | 'trustedProfiles'
  | 'privateSecure'
  | 'communityEyebrow'
  | 'communityTitle'
  | 'communityText'
  | 'maharashtra'
  | 'maharashtraText'
  | 'acrossIndia'
  | 'acrossIndiaText'
  | 'nri'
  | 'nriText'
  | 'family'
  | 'familyText'
  | 'featuredEyebrow'
  | 'featuredTitle'
  | 'featuredText'
  | 'verified'
  | 'viewProfile'
  | 'whyEyebrow'
  | 'whyTitle'
  | 'whyText'
  | 'verification'
  | 'verificationText'
  | 'privacy'
  | 'privacyText'
  | 'familyFriendly'
  | 'familyFriendlyText'
  | 'ctaEyebrow'
  | 'ctaTitle'
  | 'ctaText'
  | 'createProfile'
  | 'footerText'
  | 'privacyPolicy'
  | 'terms'
  | 'contact'
  | 'copyright'
  | 'searchReady';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    home: 'Home',
    findBride: 'Find Bride',
    findGroom: 'Find Groom',
    about: 'About Us',
    howItWorks: 'How It Works',
    login: 'Login',
    register: 'Register',
    heroEyebrow: 'A trusted Maratha matrimony community',
    heroTitle: 'A beautiful beginning to your journey together.',
    heroText:
      'Meaningful Maratha matchmaking, thoughtfully designed for brides, grooms and families.',
    lookingFor: 'Looking for',
    bride: 'Bride',
    groom: 'Groom',
    ageRange: 'Age range',
    to: 'to',
    location: 'Location',
    locationPlaceholder: 'City or state',
    searchMatches: 'Search matches',
    trustedProfiles: 'Verified profiles',
    privateSecure: 'Private & secure',
    communityEyebrow: 'Rooted in tradition',
    communityTitle: 'A community that understands your family.',
    communityText:
      'From Maharashtra to communities across the world, Varmala brings Maratha families together with care.',
    maharashtra: 'Maharashtra',
    maharashtraText: 'Connections across cities, districts and native places.',
    acrossIndia: 'Across India',
    acrossIndiaText: 'Meet families from Maratha communities throughout India.',
    nri: 'NRI community',
    nriText: 'A thoughtful space for Maratha families living abroad.',
    family: 'Family connections',
    familyText: 'A respectful experience for profiles managed by families.',
    featuredEyebrow: 'Featured profiles',
    featuredTitle: 'Thoughtful matches, presented with care.',
    featuredText:
      'Discover verified profiles from Maratha families who value tradition and meaningful connections.',
    verified: 'Verified',
    viewProfile: 'View profile',
    whyEyebrow: 'Why Varmala',
    whyTitle: 'Built for trust, privacy and family.',
    whyText:
      'A premium matrimonial experience that respects both modern expectations and traditional values.',
    verification: 'Profile verification',
    verificationText:
      'Identity and profile checks help create a more trustworthy community.',
    privacy: 'Privacy by design',
    privacyText:
      'Contact details and photographs remain private until you choose to share them.',
    familyFriendly: 'Family-friendly',
    familyFriendlyText:
      'Designed for self-managed profiles and families managing a profile together.',
    ctaEyebrow: 'Begin your journey',
    ctaTitle: 'A meaningful connection starts with a profile.',
    ctaText:
      'Create your profile in minutes and continue at your own pace with automatic progress saving.',
    createProfile: 'Create your profile',
    footerText:
      'A trusted destination for meaningful Maratha matchmaking.',
    privacyPolicy: 'Privacy policy',
    terms: 'Terms',
    contact: 'Contact',
    copyright: '© 2026 Varmala. All rights reserved.',
    searchReady: 'Search prepared — profile discovery will be available in the next release.',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    findBride: 'वधू शोधा',
    findGroom: 'वर शोधा',
    about: 'आमच्याबद्दल',
    howItWorks: 'हे कसे कार्य करते',
    login: 'लॉग इन',
    register: 'नोंदणी',
    heroEyebrow: 'विश्वासार्ह मराठा विवाह समुदाय',
    heroTitle: 'आपल्या एकत्रित प्रवासाची सुंदर सुरुवात.',
    heroText:
      'वधू, वर आणि कुटुंबांसाठी काळजीपूर्वक तयार केलेले अर्थपूर्ण मराठा विवाह जुळवणी.',
    lookingFor: 'कोण शोधत आहात?',
    bride: 'वधू',
    groom: 'वर',
    ageRange: 'वयाचा गट',
    to: 'ते',
    location: 'स्थान',
    locationPlaceholder: 'शहर किंवा राज्य',
    searchMatches: 'जोडी शोधा',
    trustedProfiles: 'सत्यापित प्रोफाइल',
    privateSecure: 'खासगी व सुरक्षित',
    communityEyebrow: 'परंपरेतून जोडलेले',
    communityTitle: 'आपल्या कुटुंबाला समजणारा समुदाय.',
    communityText:
      'महाराष्ट्रापासून जगभरातील मराठा कुटुंबांपर्यंत, वरमाला काळजीपूर्वक जोडणी करते.',
    maharashtra: 'महाराष्ट्र',
    maharashtraText: 'शहरे, जिल्हे आणि मूळ गावांमधील नाती.',
    acrossIndia: 'भारतभर',
    acrossIndiaText: 'भारतभरातील मराठा कुटुंबांशी ओळख.',
    nri: 'NRI समुदाय',
    nriText: 'परदेशात राहणाऱ्या मराठा कुटुंबांसाठी विचारपूर्वक तयार केलेली जागा.',
    family: 'कौटुंबिक नाती',
    familyText: 'कुटुंबाद्वारे व्यवस्थापित प्रोफाइलसाठी आदरयुक्त अनुभव.',
    featuredEyebrow: 'प्रमुख प्रोफाइल',
    featuredTitle: 'काळजीपूर्वक प्रस्तुत केलेली योग्य जोडणी.',
    featuredText:
      'परंपरा आणि अर्थपूर्ण नात्यांना महत्व देणाऱ्या मराठा कुटुंबांची सत्यापित प्रोफाइल पाहा.',
    verified: 'सत्यापित',
    viewProfile: 'प्रोफाइल पहा',
    whyEyebrow: 'वरमाला का?',
    whyTitle: 'विश्वास, गोपनीयता आणि कुटुंबासाठी तयार.',
    whyText:
      'आधुनिक अपेक्षा आणि पारंपरिक मूल्यांचा आदर करणारा प्रीमियम विवाह अनुभव.',
    verification: 'प्रोफाइल सत्यापन',
    verificationText:
      'ओळख आणि प्रोफाइल तपासणी अधिक विश्वासार्ह समुदाय निर्माण करते.',
    privacy: 'गोपनीयतेला प्राधान्य',
    privacyText:
      'आपण स्वतः निवडत नाही तोपर्यंत संपर्क तपशील आणि फोटो खासगी राहतात.',
    familyFriendly: 'कुटुंबास अनुकूल',
    familyFriendlyText:
      'स्वतः व्यवस्थापित आणि कुटुंबाद्वारे व्यवस्थापित प्रोफाइलसाठी तयार.',
    ctaEyebrow: 'प्रवास सुरू करा',
    ctaTitle: 'अर्थपूर्ण नात्याची सुरुवात प्रोफाइलपासून.',
    ctaText:
      'काही मिनिटांत प्रोफाइल तयार करा आणि आपोआप प्रगती जतन करून पुढे जा.',
    createProfile: 'प्रोफाइल तयार करा',
    footerText: 'अर्थपूर्ण मराठा विवाहासाठी विश्वासार्ह ठिकाण.',
    privacyPolicy: 'गोपनीयता धोरण',
    terms: 'अटी',
    contact: 'संपर्क',
    copyright: '© २०२६ वरमाला. सर्व हक्क राखीव.',
    searchReady: 'शोध तयार — प्रोफाइल शोध पुढील प्रकाशनात उपलब्ध होईल.',
  },
};

interface FeaturedProfile {
  name: string;
  age: number;
  location: string;
  profession: string;
  image: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly fb = new FormBuilder();
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly searchMessage = signal('');
  readonly mobileMenuOpen = signal(false);

  readonly searchForm = this.fb.nonNullable.group({
    lookingFor: ['bride', Validators.required],
    minAge: [25, Validators.required],
    maxAge: [32, Validators.required],
    location: ['', Validators.required],
  });

  readonly profiles: FeaturedProfile[] = [
    {
      name: 'Prajakta',
      age: 29,
      location: 'Pune, Maharashtra',
      profession: 'Architect',
      image:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Sanket',
      age: 31,
      location: 'Mumbai, Maharashtra',
      profession: 'Entrepreneur',
      image:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85',
    },
    {
      name: 'Ananya',
      age: 28,
      location: 'Nagpur, Maharashtra',
      profession: 'Doctor',
      image:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85',
    },
  ];

  t(key: TranslationKey): string {
    return this.languageService.translate(`home.${key}`);
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  submitSearch(): void {
    this.searchForm.markAllAsTouched();
    if (this.searchForm.valid) {
      const value = this.searchForm.getRawValue();
      const route =
        value.lookingFor === 'bride' ? '/find-bride' : '/find-groom';
      void this.router.navigate([route], {
        queryParams: {
          minAge: value.minAge,
          maxAge: value.maxAge,
          location: value.location,
        },
      });
    }
  }
}

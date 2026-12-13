import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import {
  AppLanguage,
  LanguageService,
} from '../../core/transloco/language.service';

type PageKey =
  | 'how-it-works'
  | 'community'
  | 'success-stories'
  | 'membership'
  | 'contact'
  | 'faq';

type Language = 'en' | 'mr';

interface PageCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
}

const pageCopy: Record<Language, Record<PageKey, PageCopy>> = {
  en: {
    'how-it-works': {
      eyebrow: 'How it works',
      title: 'A simple path to meaningful connections.',
      subtitle:
        'Create your profile, discover compatible people and connect at a pace that feels comfortable.',
    },
    community: {
      eyebrow: 'Maratha community',
      title: 'Rooted in Maharashtra. Connected across the world.',
      subtitle:
        'A Maratha-first experience designed around families, native places and meaningful traditions.',
    },
    'success-stories': {
      eyebrow: 'Success stories',
      title: 'Real journeys, meaningful beginnings.',
      subtitle:
        'Stories from families who found a respectful and thoughtful way to connect.',
    },
    membership: {
      eyebrow: 'Membership plans',
      title: 'Choose the support that fits your journey.',
      subtitle:
        'Start with the essentials, or unlock more discovery and communication tools.',
    },
    contact: {
      eyebrow: 'Contact us',
      title: 'We are here to help.',
      subtitle:
        'Have a question about Varmala? Send us a message and our team will respond.',
    },
    faq: {
      eyebrow: 'Frequently asked questions',
      title: 'Answers for your journey.',
      subtitle:
        'Find clear information about profiles, privacy, membership and matchmaking.',
    },
  },
  mr: {
    'how-it-works': {
      eyebrow: 'हे कसे कार्य करते',
      title: 'अर्थपूर्ण नात्याचा सोपा प्रवास.',
      subtitle:
        'प्रोफाइल तयार करा, योग्य व्यक्तींना शोधा आणि आरामदायक गतीने संवाद साधा.',
    },
    community: {
      eyebrow: 'मराठा समुदाय',
      title: 'महाराष्ट्रात रुजलेले. जगभर जोडलेले.',
      subtitle:
        'कुटुंबे, मूळ गाव आणि अर्थपूर्ण परंपरांभोवती तयार केलेला मराठा-केंद्रित अनुभव.',
    },
    'success-stories': {
      eyebrow: 'यशोगाथा',
      title: 'वास्तव प्रवास, अर्थपूर्ण सुरुवात.',
      subtitle:
        'आदरयुक्त आणि विचारपूर्वक जोडणी शोधलेल्या कुटुंबांच्या कथा.',
    },
    membership: {
      eyebrow: 'सदस्यत्व योजना',
      title: 'आपल्या प्रवासाला योग्य समर्थन निवडा.',
      subtitle:
        'मूलभूत सुविधांपासून सुरुवात करा किंवा अधिक शोध आणि संवाद सुविधा अनलॉक करा.',
    },
    contact: {
      eyebrow: 'संपर्क',
      title: 'आम्ही मदतीसाठी आहोत.',
      subtitle:
        'वरमाला बद्दल प्रश्न आहे? संदेश पाठवा, आमची टीम प्रतिसाद देईल.',
    },
    faq: {
      eyebrow: 'वारंवार विचारले जाणारे प्रश्न',
      title: 'आपल्या प्रवासासाठी उत्तरे.',
      subtitle:
        'प्रोफाइल, गोपनीयता, सदस्यत्व आणि विवाह जुळवणीची स्पष्ट माहिती मिळवा.',
    },
  },
};

@Component({
  selector: 'app-public-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './public-info.component.html',
  styleUrl: './public-info.component.scss',
})
export class PublicInfoComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly languageService = inject(LanguageService);

  readonly language = this.languageService.language;
  readonly page = signal<PageKey>(
    (this.route.snapshot.data['page'] as PageKey) ?? 'how-it-works',
  );
  readonly openFaq = signal<number | null>(0);
  readonly contactSent = signal(false);

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    mobileNumber: [
      '',
      [Validators.required, Validators.pattern(/^([6-9]\d{9})$/)],
    ],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  readonly faqs = [
    {
      question: 'Who can create a Varmala profile?',
      answer:
        'Adult brides, grooms and family members managing a matrimonial profile can create an account.',
    },
    {
      question: 'Is Varmala only for Maratha families?',
      answer:
        'The initial platform is focused exclusively on the Maratha community, with configurable architecture for future expansion.',
    },
    {
      question: 'Are contact details visible to everyone?',
      answer:
        'No. Contact details remain private by default and are shared only through approved member permissions.',
    },
    {
      question: 'How does profile verification work?',
      answer:
        'Profiles can be reviewed through identity, mobile and document checks. Verification indicators help members assess trust.',
    },
    {
      question: 'Can a parent manage a profile?',
      answer:
        'Yes. The registration flow supports self, parent, guardian and sibling-managed profiles.',
    },
    {
      question: 'Can I continue registration later?',
      answer:
        'Yes. Registration progress is saved automatically so members can continue from where they stopped.',
    },
  ];

  get copy(): PageCopy {
    const page =
      this.page() === 'success-stories'
        ? 'successStories'
        : this.page();
    return {
      eyebrow: this.languageService.translate(
        `publicInfo.${page}.eyebrow`,
      ),
      title: this.languageService.translate(`publicInfo.${page}.title`),
      subtitle: this.languageService.translate(
        `publicInfo.${page}.subtitle`,
      ),
    };
  }

  setLanguage(language: AppLanguage): void {
    this.languageService.setLanguage(language);
  }

  toggleFaq(index: number): void {
    this.openFaq.update((open) => (open === index ? null : index));
  }

  submitContact(): void {
    this.contactForm.markAllAsTouched();
    if (this.contactForm.valid) {
      this.contactSent.set(true);
      this.contactForm.reset();
    }
  }
}

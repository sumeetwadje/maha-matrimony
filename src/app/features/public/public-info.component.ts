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

interface PageCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
}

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

  closeHeaderMenu(id: string): void {
    document.getElementById(id)?.removeAttribute('open');
  }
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
    const page = this.page();
    const translationPage =
      page === 'how-it-works'
        ? 'howItWorks'
        : page === 'success-stories'
          ? 'successStories'
          : page;
    return {
      eyebrow: this.languageService.translate(
        `publicInfo.${translationPage}.eyebrow`,
      ),
      title: this.languageService.translate(
        `publicInfo.${translationPage}.title`,
      ),
      subtitle: this.languageService.translate(
        `publicInfo.${translationPage}.subtitle`,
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

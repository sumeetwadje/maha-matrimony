import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-route-placeholder',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="route-placeholder">
      <p class="section">{{ section }}</p>
      <h1>{{ title }}</h1>
      <p>This route is ready. The page implementation can be added here next.</p>
      <a routerLink="/">Return to homepage</a>
    </main>
  `,
  styles: `
    :host {
      display: grid;
      min-height: 100vh;
      place-items: center;
      padding: 32px;
      box-sizing: border-box;
      background: #f8f4ec;
      color: #343434;
    }

    .route-placeholder {
      max-width: 620px;
      padding: clamp(32px, 6vw, 72px);
      border: 1px solid #e8e0d6;
      border-radius: 24px;
      background: #fff;
      box-shadow: 0 18px 60px rgba(52, 52, 52, 0.07);
      text-align: center;
    }

    .section {
      color: #c5a46d;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.16em;
    }

    h1 {
      margin: 12px 0;
      color: #722b3a;
      font-family: 'Playfair Display', 'Noto Serif Devanagari', serif;
      font-size: clamp(36px, 6vw, 56px);
    }

    p {
      color: #766b62;
      line-height: 1.7;
    }

    a {
      display: inline-block;
      margin-top: 18px;
      border-radius: 999px;
      padding: 12px 22px;
      background: #722b3a;
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }
  `,
})
export class RoutePlaceholderComponent {
  private readonly route = inject(ActivatedRoute);

  readonly title =
    (this.route.snapshot.data['title'] as string | undefined) ?? 'Page';
  readonly section =
    (this.route.snapshot.data['section'] as string | undefined) ??
    'Varmala';
}

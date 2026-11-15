import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'store-placeholder-page',
  imports: [RouterLink],
  template: `
    <section class="placeholder-page" aria-labelledby="page-title">
      <p class="eyebrow">TIENDA DIGITAL</p>
      <h1 id="page-title">{{ title }}</h1>
      <p class="intro">{{ description }}</p>
      <a class="button button-primary" routerLink="/">Volver al inicio</a>
    </section>
  `,
  styles: [`
    .placeholder-page { max-width: 50rem; margin: 3rem auto 5rem; padding: clamp(1.5rem, 5vw, 4rem); background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow-soft); }
    h1 { margin: .45rem 0 .75rem; font-size: clamp(2rem, 5vw, 3.25rem); letter-spacing: -.04em; }
    .intro { max-width: 42rem; margin-bottom: 2rem; color: var(--muted); font-size: 1.1rem; line-height: 1.65; }
  `],
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly title = this.route.snapshot.data['title'] as string;
  protected readonly description = this.route.snapshot.data['description'] as string;
}

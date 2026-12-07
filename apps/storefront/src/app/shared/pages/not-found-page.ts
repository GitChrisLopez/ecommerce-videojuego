import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'store-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="not-found" aria-labelledby="not-found-title">
      <h1 id="not-found-title">No encontramos esa página</h1>
      <p>La dirección no corresponde a un contenido disponible.</p>
      <a class="button button-primary" routerLink="/">Ir al catálogo</a>
    </section>
  `,
  styles: [`
    .not-found { max-width: 42rem; margin: 4rem auto 6rem; text-align: center; }
    h1 { margin: .5rem 0; font-size: 2.25rem; letter-spacing: -.03em; }
    p { color: var(--muted); margin: 0 auto 1.5rem; line-height: 1.6; }
    @media (max-width: 520px) { h1 { font-size: 1.9rem; } }
  `],
})
export class NotFoundPage {}

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'store-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="not-found" aria-labelledby="not-found-title">
      <p class="eyebrow">404 · PÁGINA NO ENCONTRADA</p>
      <h1 id="not-found-title">Este nivel no existe</h1>
      <p>El enlace puede estar incompleto o el contenido ya no está disponible.</p>
      <a class="button button-primary" routerLink="/">Volver al catálogo</a>
    </section>
  `,
  styles: [`
    .not-found { max-width: 42rem; margin: 4rem auto 6rem; text-align: center; }
    h1 { margin: .5rem 0; font-size: clamp(2rem, 6vw, 3.5rem); letter-spacing: -.04em; }
    p:not(.eyebrow) { color: var(--muted); margin: 0 auto 1.5rem; line-height: 1.6; }
  `],
})
export class NotFoundPage {}

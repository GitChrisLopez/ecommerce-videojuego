import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'mobile-not-found-page',
  imports: [RouterLink],
  template: `<section class="not-found"><h1>No encontramos esa página</h1><p>La dirección puede haber cambiado o el juego ya no está disponible.</p><a class="button button-primary" routerLink="/tienda">Volver a la tienda</a></section>`,
  styles: [`
    .not-found { display: grid; min-height: 60vh; justify-items: start; align-content: center; gap: .8rem; max-width: 32rem; margin: 0 auto; }
    h1 { margin: 0; font-size: clamp(1.9rem, 7vw, 2.7rem); letter-spacing: -.04em; }
    p { margin: 0; color: var(--muted); line-height: 1.55; }
  `],
})
export class NotFoundPage {}

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ standalone: true, imports: [RouterLink], template: `
  <main class="not-found"><div class="not-found-code">404</div><h1>No encontramos esa pantalla</h1><p>La dirección puede haber cambiado o ya no existe.</p><a class="button button-primary" routerLink="/">Volver al resumen</a></main>
`, styles: [`.not-found{display:grid;min-height:100vh;align-content:center;justify-items:center;padding:28px;text-align:center}.not-found-code{color:var(--accent);font-size:4rem;font-weight:760;letter-spacing:-.05em}.not-found h1{margin:6px 0;font-size:1.55rem}.not-found p{margin:0 0 20px;color:var(--muted)}`] })
export class NotFoundPage {}

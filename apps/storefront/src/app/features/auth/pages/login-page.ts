import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { SessionStore } from '../../../core/session/session-store';
import { StoreApiError } from '../../../core/api/api-client.service';
import { mensajeAmigable } from '../../../core/api/api-client.service';

@Component({
  selector: 'store-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-wrap" aria-labelledby="login-title">
      <div class="auth-card">
        <p class="eyebrow">BIENVENIDO DE VUELTA</p>
        <h1 id="login-title">Inicia sesión</h1>
        <p class="intro">Entra a tu cuenta para retomar el carrito y consultar tus juegos.</p>
        @if (errorMessage()) {
          <div class="form-alert" role="alert">{{ errorMessage() }}</div>
        }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="field">
            <label for="correo">Correo electrónico</label>
            <input id="correo" type="email" formControlName="correo" autocomplete="email" [attr.aria-invalid]="fieldError('correo') ? 'true' : null" [attr.aria-describedby]="fieldError('correo') ? 'correo-error' : null" />
            @if (fieldError('correo')) { <small id="correo-error" class="field-error">{{ fieldError('correo') }}</small> }
          </div>
          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" type="password" formControlName="password" autocomplete="current-password" [attr.aria-invalid]="fieldError('password') ? 'true' : null" [attr.aria-describedby]="fieldError('password') ? 'password-error' : null" />
            @if (fieldError('password')) { <small id="password-error" class="field-error">{{ fieldError('password') }}</small> }
          </div>
          <button class="button button-primary submit" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Entrando…' : 'Entrar a mi cuenta' }}
          </button>
        </form>
        <p class="switch">¿Aún no tienes cuenta? <a routerLink="/registro">Crear una cuenta</a></p>
      </div>
      <aside class="auth-aside" aria-label="Ventajas de tu cuenta">
        <span class="aside-icon" aria-hidden="true">✦</span>
        <h2>Tu colección, en un solo lugar.</h2>
        <p>Guarda tus juegos en el carrito, sigue tus pedidos y accede a las keys de tus compras.</p>
      </aside>
    </section>
  `,
  styles: [`
    .auth-wrap { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(17rem, .9fr); max-width: 58rem; margin: 3rem auto 5rem; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-soft); }
    .auth-card { padding: clamp(1.5rem, 5vw, 3rem); }
    h1 { margin: .5rem 0 .6rem; font-size: clamp(2rem, 5vw, 2.65rem); letter-spacing: -.045em; }
    .intro { margin: 0 0 1.7rem; color: var(--muted); line-height: 1.55; }
    .field { display: grid; gap: .45rem; margin-bottom: 1.1rem; }
    label { color: var(--muted-ink); font-size: .9rem; font-weight: 700; }
    input { width: 100%; min-height: 2.9rem; padding: .7rem .8rem; border: 1px solid var(--line-strong); border-radius: .65rem; background: #fff; color: var(--ink); }
    input[aria-invalid="true"] { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .82rem; }
    .form-alert { margin-bottom: 1rem; padding: .8rem .9rem; border: 1px solid #efc8c8; border-radius: .65rem; background: #fff3f3; color: #842e2e; font-size: .9rem; }
    .submit { width: 100%; margin-top: .35rem; }
    .switch { margin: 1.2rem 0 0; color: var(--muted); font-size: .9rem; text-align: center; }
    .switch a { font-weight: 700; }
    .auth-aside { display: flex; flex-direction: column; justify-content: center; padding: 2.3rem; background: var(--accent-soft); }
    .aside-icon { display: grid; width: 2.6rem; aspect-ratio: 1; place-items: center; border-radius: .8rem; background: #fff; color: var(--accent); font-size: 1.25rem; }
    .auth-aside h2 { max-width: 14rem; margin: 1.2rem 0 .65rem; font-size: 1.6rem; letter-spacing: -.035em; }
    .auth-aside p { max-width: 18rem; margin: 0; color: #555981; line-height: 1.65; }
    @media (max-width: 700px) { .auth-wrap { grid-template-columns: 1fr; margin: 1.5rem auto 3rem; } .auth-aside { padding: 1.5rem; } .auth-aside h2 { max-width: none; } }
  `],
})
export class LoginPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly form = this.formBuilder.nonNullable.group({
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(128)]],
  });

  protected fieldError(name: 'correo' | 'password'): string {
    const control = this.form.controls[name];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return name === 'correo' ? 'Escribe tu correo electrónico.' : 'Escribe tu contraseña.';
    if (control.hasError('email')) return 'Escribe un correo válido.';
    if (control.hasError('maxlength')) return 'El valor es demasiado largo.';
    return '';
  }

  protected submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (credential) => {
        this.submitting.set(false);
        if (credential.usuario.rol !== 'CLIENTE') {
          this.session.end();
          this.errorMessage.set('Este portal es para clientes. El panel administrativo no forma parte de esta aplicación.');
          return;
        }
        this.session.start(credential);
        void this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(error instanceof StoreApiError && error.status === 401
          ? 'El correo o la contraseña no coinciden.'
          : mensajeAmigable(error, 'No pudimos iniciar sesión. Inténtalo de nuevo.'));
      },
    });
  }

  private safeReturnUrl(): string {
    const requested = this.route.snapshot.queryParamMap.get('returnUrl');
    return requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/';
  }
}

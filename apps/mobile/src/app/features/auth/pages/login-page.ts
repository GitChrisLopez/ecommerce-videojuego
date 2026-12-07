import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StoreApiError, mensajeAmigable } from '../../../core/api/api-client.service';
import { SessionStore } from '../../../core/session/session-store';
import { AuthService } from '../auth.service';

@Component({
  selector: 'mobile-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page" aria-labelledby="login-title">
      <h1 id="login-title">Inicia sesión</h1>
      <p class="intro">Entra para consultar tus compras, tu carrito y las keys de tu biblioteca.</p>
      @if (errorMessage()) { <p class="form-alert" role="alert">{{ errorMessage() }}</p> }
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
        <button class="button button-primary submit" type="submit" [disabled]="submitting()">{{ submitting() ? 'Entrando…' : 'Entrar' }}</button>
      </form>
      <p class="switch">¿Aún no tienes cuenta? <a routerLink="/registro">Crear una cuenta</a></p>
    </section>
  `,
  styles: [`
    .auth-page { width: min(100%, 29rem); margin: 1.5rem auto; padding: clamp(1.2rem, 5vw, 2rem); border: 1px solid var(--line); border-radius: 1rem; background: var(--surface); }
    h1 { margin: 0; font-size: clamp(1.7rem, 7vw, 2.15rem); letter-spacing: -.04em; }
    .intro { margin: .55rem 0 1.4rem; color: var(--muted); font-size: .9rem; line-height: 1.55; }
    .field { display: grid; gap: .4rem; margin-bottom: .95rem; }
    label { color: var(--muted-ink); font-size: .8rem; font-weight: 700; }
    input { width: 100%; min-height: 2.85rem; padding: .65rem .75rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    input[aria-invalid="true"] { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .74rem; }
    .form-alert { margin: 0 0 1rem; padding: .7rem .8rem; border: 1px solid #efc8c8; border-radius: .6rem; background: #fff3f3; color: #842e2e; font-size: .82rem; line-height: 1.45; }
    .submit { width: 100%; margin-top: .2rem; }
    .switch { margin: 1.1rem 0 0; color: var(--muted); font-size: .82rem; text-align: center; }
    .switch a { font-weight: 750; }
    @media (min-width: 720px) { .auth-page { margin-block: 3rem; } }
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
          this.errorMessage.set('Esta aplicación es para clientes. El personal debe usar el panel administrativo.');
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
    return requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/biblioteca';
  }
}

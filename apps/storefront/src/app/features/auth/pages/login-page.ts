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
        <h1 id="login-title">Inicia sesión</h1>
        <p class="intro">Usa tu correo y contraseña para entrar.</p>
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
    </section>
  `,
  styles: [`
    .auth-wrap { max-width: 34rem; margin: 3rem auto 5rem; padding: clamp(1.4rem, 5vw, 2.2rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); }
    h1 { margin: 0 0 .5rem; font-size: 2rem; letter-spacing: -.03em; }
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
    @media (max-width: 700px) { .auth-wrap { margin: 1.5rem auto 3rem; } }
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

import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { SessionStore } from '../../../core/session/session-store';
import { StoreApiError, mensajeAmigable } from '../../../core/api/api-client.service';

function samePassword(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmation = control.get('confirmarPassword')?.value;
  return password === confirmation ? null : { passwordMismatch: true };
}

@Component({
  selector: 'store-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="register-wrap" aria-labelledby="register-title">
      <div class="register-heading">
        <p class="eyebrow">CREA TU CUENTA</p>
        <h1 id="register-title">Empieza tu colección</h1>
        <p>Regístrate para conservar tu carrito y tener tus compras siempre a mano.</p>
      </div>
      @if (errorMessage()) { <div class="form-alert" role="alert">{{ errorMessage() }}</div> }
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="field-grid">
          <div class="field">
            <label for="nombre">Nombre</label>
            <input id="nombre" formControlName="nombre" autocomplete="name" [attr.aria-invalid]="fieldError('nombre') ? 'true' : null" [attr.aria-describedby]="fieldError('nombre') ? 'nombre-error' : null" />
            @if (fieldError('nombre')) { <small id="nombre-error" class="field-error">{{ fieldError('nombre') }}</small> }
          </div>
          <div class="field">
            <label for="telefono">Teléfono</label>
            <input id="telefono" type="tel" formControlName="telefono" autocomplete="tel" [attr.aria-invalid]="fieldError('telefono') ? 'true' : null" [attr.aria-describedby]="fieldError('telefono') ? 'telefono-error' : null" />
            @if (fieldError('telefono')) { <small id="telefono-error" class="field-error">{{ fieldError('telefono') }}</small> }
          </div>
        </div>
        <div class="field">
          <label for="correo">Correo electrónico</label>
          <input id="correo" type="email" formControlName="correo" autocomplete="email" [attr.aria-invalid]="fieldError('correo') ? 'true' : null" [attr.aria-describedby]="fieldError('correo') ? 'correo-error' : null" />
          @if (fieldError('correo')) { <small id="correo-error" class="field-error">{{ fieldError('correo') }}</small> }
        </div>
        <div class="field-grid">
          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" type="password" formControlName="password" autocomplete="new-password" [attr.aria-invalid]="fieldError('password') ? 'true' : null" [attr.aria-describedby]="fieldError('password') ? 'password-error' : null" />
            @if (fieldError('password')) { <small id="password-error" class="field-error">{{ fieldError('password') }}</small> }
          </div>
          <div class="field">
            <label for="confirmarPassword">Confirma la contraseña</label>
            <input id="confirmarPassword" type="password" formControlName="confirmarPassword" autocomplete="new-password" [attr.aria-invalid]="fieldError('confirmarPassword') ? 'true' : null" [attr.aria-describedby]="fieldError('confirmarPassword') ? 'confirmar-error' : null" />
            @if (fieldError('confirmarPassword')) { <small id="confirmar-error" class="field-error">{{ fieldError('confirmarPassword') }}</small> }
          </div>
        </div>
        <button class="button button-primary submit" type="submit" [disabled]="submitting()">{{ submitting() ? 'Creando cuenta…' : 'Crear cuenta' }}</button>
      </form>
      <p class="switch">¿Ya tienes cuenta? <a routerLink="/login">Iniciar sesión</a></p>
    </section>
  `,
  styles: [`
    .register-wrap { max-width: 47rem; margin: 2.5rem auto 5rem; padding: clamp(1.5rem, 5vw, 3rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-soft); }
    .register-heading { max-width: 35rem; margin-bottom: 1.8rem; }
    h1 { margin: .5rem 0 .6rem; font-size: clamp(2rem, 5vw, 2.7rem); letter-spacing: -.045em; }
    .register-heading p:not(.eyebrow) { margin: 0; color: var(--muted); line-height: 1.6; }
    .field-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 1rem; }
    .field { display: grid; gap: .45rem; margin-bottom: 1rem; }
    label { color: var(--muted-ink); font-size: .9rem; font-weight: 700; }
    input { width: 100%; min-height: 2.9rem; padding: .7rem .8rem; border: 1px solid var(--line-strong); border-radius: .65rem; background: #fff; color: var(--ink); }
    input[aria-invalid="true"] { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .82rem; }
    .form-alert { margin-bottom: 1rem; padding: .8rem .9rem; border: 1px solid #efc8c8; border-radius: .65rem; background: #fff3f3; color: #842e2e; font-size: .9rem; }
    .submit { width: 100%; margin-top: .35rem; }
    .switch { margin: 1.2rem 0 0; color: var(--muted); font-size: .9rem; text-align: center; }
    .switch a { font-weight: 700; }
    @media (max-width: 560px) { .field-grid { grid-template-columns: 1fr; gap: 0; } .register-wrap { margin-block: 1.5rem 3rem; } }
  `],
})
export class RegisterPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly form = this.formBuilder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    telefono: ['', [Validators.required, Validators.minLength(7), Validators.maxLength(30)]],
    password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(128)]],
    confirmarPassword: ['', [Validators.required]],
  }, { validators: samePassword });

  protected fieldError(name: 'nombre' | 'correo' | 'telefono' | 'password' | 'confirmarPassword'): string {
    const control = this.form.controls[name];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Este campo es obligatorio.';
    if (control.hasError('email')) return 'Escribe un correo válido.';
    if (control.hasError('minlength')) {
      const required = control.getError('minlength').requiredLength as number;
      return `Escribe al menos ${required} caracteres.`;
    }
    if (control.hasError('maxlength')) return 'El valor es demasiado largo.';
    if (name === 'confirmarPassword' && this.form.hasError('passwordMismatch')) return 'Las contraseñas no coinciden.';
    return '';
  }

  protected submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const { confirmarPassword, ...request } = this.form.getRawValue();
    void confirmarPassword;
    this.auth.register(request).subscribe({
      next: (credential) => {
        this.submitting.set(false);
        this.session.start(credential);
        void this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(error instanceof StoreApiError && error.status === 409
          ? 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.'
          : mensajeAmigable(error, 'No pudimos crear tu cuenta. Revisa los datos e inténtalo de nuevo.'));
      },
    });
  }

  private safeReturnUrl(): string {
    const requested = this.route.snapshot.queryParamMap.get('returnUrl');
    return requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/';
  }
}

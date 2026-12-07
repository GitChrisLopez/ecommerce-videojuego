import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StoreApiError, mensajeAmigable } from '../../../core/api/api-client.service';
import { SessionStore } from '../../../core/session/session-store';
import { AuthService } from '../auth.service';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmar')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'mobile-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page register-page" aria-labelledby="register-title">
      <h1 id="register-title">Crea tu cuenta</h1>
      <p class="intro">Tu carrito y tus compras quedarán asociados a tu cuenta.</p>
      @if (errorMessage()) { <p class="form-alert" role="alert">{{ errorMessage() }}</p> }
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="field"><label for="nombre">Nombre</label><input id="nombre" formControlName="nombre" autocomplete="name" [attr.aria-invalid]="fieldError('nombre') ? 'true' : null" [attr.aria-describedby]="fieldError('nombre') ? 'nombre-error' : null" />@if (fieldError('nombre')) { <small id="nombre-error" class="field-error">{{ fieldError('nombre') }}</small> }</div>
        <div class="field"><label for="telefono">Teléfono</label><input id="telefono" type="tel" formControlName="telefono" autocomplete="tel" [attr.aria-invalid]="fieldError('telefono') ? 'true' : null" [attr.aria-describedby]="fieldError('telefono') ? 'telefono-error' : null" />@if (fieldError('telefono')) { <small id="telefono-error" class="field-error">{{ fieldError('telefono') }}</small> }</div>
        <div class="field"><label for="correo">Correo electrónico</label><input id="correo" type="email" formControlName="correo" autocomplete="email" [attr.aria-invalid]="fieldError('correo') ? 'true' : null" [attr.aria-describedby]="fieldError('correo') ? 'correo-error' : null" />@if (fieldError('correo')) { <small id="correo-error" class="field-error">{{ fieldError('correo') }}</small> }</div>
        <div class="field"><label for="password">Contraseña</label><input id="password" type="password" formControlName="password" autocomplete="new-password" [attr.aria-invalid]="fieldError('password') ? 'true' : null" [attr.aria-describedby]="fieldError('password') ? 'password-error' : null" />@if (fieldError('password')) { <small id="password-error" class="field-error">{{ fieldError('password') }}</small> }</div>
        <div class="field"><label for="confirmar">Confirma la contraseña</label><input id="confirmar" type="password" formControlName="confirmar" autocomplete="new-password" [attr.aria-invalid]="fieldError('confirmar') ? 'true' : null" [attr.aria-describedby]="fieldError('confirmar') ? 'confirmar-error' : null" />@if (fieldError('confirmar')) { <small id="confirmar-error" class="field-error">{{ fieldError('confirmar') }}</small> }</div>
        <button class="button button-primary submit" type="submit" [disabled]="submitting()">{{ submitting() ? 'Creando cuenta…' : 'Crear cuenta' }}</button>
      </form>
      <p class="switch">¿Ya tienes cuenta? <a routerLink="/login">Iniciar sesión</a></p>
    </section>
  `,
  styles: [`
    .auth-page { width: min(100%, 31rem); margin: 1.5rem auto; padding: clamp(1.2rem, 5vw, 2rem); border: 1px solid var(--line); border-radius: 1rem; background: var(--surface); }
    h1 { margin: 0; font-size: clamp(1.7rem, 7vw, 2.15rem); letter-spacing: -.04em; }
    .intro { margin: .55rem 0 1.4rem; color: var(--muted); font-size: .9rem; line-height: 1.55; }
    .field { display: grid; gap: .4rem; margin-bottom: .8rem; }
    label { color: var(--muted-ink); font-size: .8rem; font-weight: 700; }
    input { width: 100%; min-height: 2.75rem; padding: .62rem .75rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    input[aria-invalid="true"] { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .74rem; }
    .form-alert { margin: 0 0 1rem; padding: .7rem .8rem; border: 1px solid #efc8c8; border-radius: .6rem; background: #fff3f3; color: #842e2e; font-size: .82rem; line-height: 1.45; }
    .submit { width: 100%; margin-top: .25rem; }
    .switch { margin: 1.1rem 0 0; color: var(--muted); font-size: .82rem; text-align: center; }
    .switch a { font-weight: 750; }
    @media (min-width: 720px) { .auth-page { margin-block: 2.4rem; } }
  `],
})
export class RegisterPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly form = this.formBuilder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    telefono: ['', [Validators.required, Validators.minLength(7), Validators.maxLength(30)]],
    password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(128)]],
    confirmar: ['', [Validators.required]],
  }, { validators: passwordsMatch });

  protected fieldError(name: 'nombre' | 'correo' | 'telefono' | 'password' | 'confirmar'): string {
    const control = this.form.controls[name];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Este campo es obligatorio.';
    if (control.hasError('email')) return 'Escribe un correo válido.';
    if (control.hasError('minlength')) return `Escribe al menos ${control.getError('minlength').requiredLength} caracteres.`;
    if (control.hasError('maxlength')) return 'El valor es demasiado largo.';
    if (name === 'confirmar' && this.form.hasError('mismatch')) return 'Las contraseñas no coinciden.';
    return '';
  }

  protected submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const { confirmar, ...request } = this.form.getRawValue();
    void confirmar;
    this.auth.register(request).subscribe({
      next: (credential) => {
        this.submitting.set(false);
        if (credential.usuario.rol !== 'CLIENTE') {
          this.errorMessage.set('El registro público solo permite crear cuentas de cliente.');
          return;
        }
        this.session.start(credential);
        void this.router.navigateByUrl('/biblioteca');
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(error instanceof StoreApiError && error.status === 409
          ? 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.'
          : mensajeAmigable(error, 'No pudimos crear tu cuenta. Revisa los datos e inténtalo de nuevo.'));
      },
    });
  }
}

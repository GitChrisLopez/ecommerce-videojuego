import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthApi } from './auth-api.service';
import { SessionStore } from '../../core/session/session-store';
import { ServiceError } from '../../core/api/api-client.service';

@Component({
  standalone: true, selector: 'admin-login', imports: [ReactiveFormsModule],
  template: `
    <main class="login-screen">
      <section class="login-intro">
        <div class="login-brand"><span class="brand-mark">P</span><span>PIXEL STORE <small>ADMINISTRACIÓN</small></span></div>
        <div class="login-message"><h1>Operación clara, tienda en marcha.</h1><p>Administra el catálogo, revisa el inventario digital y consulta las órdenes desde un solo lugar.</p></div>
        <div class="login-meta">Acceso reservado al personal autorizado.</div>
      </section>
      <section class="login-form-side">
        <form class="login-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <h2>Iniciar sesión</h2><p>Ingresa con la cuenta de administración de la tienda.</p>
          @if (expired) { <div class="notice notice-warning" role="status">Tu sesión terminó. Inicia sesión para continuar.</div> }
          @if (error) { <div class="notice notice-error" role="alert">{{ error }}</div> }
          <div class="field">
            <label for="email">Correo electrónico</label>
            <input id="email" type="email" autocomplete="username" formControlName="correo" [attr.aria-invalid]="form.controls.correo.touched && form.controls.correo.invalid" aria-describedby="email-error">
            @if (form.controls.correo.touched && form.controls.correo.hasError('required')) { <span id="email-error" class="field-error">Escribe tu correo.</span> }
            @else if (form.controls.correo.touched && form.controls.correo.hasError('email')) { <span id="email-error" class="field-error">Revisa el formato del correo.</span> }
          </div>
          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" type="password" autocomplete="current-password" formControlName="password" [attr.aria-invalid]="form.controls.password.touched && form.controls.password.invalid" aria-describedby="password-error">
            @if (form.controls.password.touched && form.controls.password.hasError('required')) { <span id="password-error" class="field-error">Escribe tu contraseña.</span> }
          </div>
          <button class="button button-primary" type="submit" [disabled]="loading">{{ loading ? 'Validando acceso…' : 'Entrar al panel' }}</button>
        </form>
      </section>
    </main>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthApi);
  private readonly session = inject(SessionStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly expired = this.route.snapshot.queryParamMap.get('expired') === '1';
  protected readonly form = this.fb.nonNullable.group({ correo: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  protected loading = false;
  protected error = '';

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) return;
    this.loading = true; this.error = '';
    try {
      const credential = await this.auth.login(this.form.controls.correo.value.trim(), this.form.controls.password.value);
      if (credential.usuario.rol !== 'ADMINISTRADOR') { this.error = 'Esta cuenta no tiene permisos para entrar al panel.'; return; }
      this.session.start(credential);
      const requested = this.route.snapshot.queryParamMap.get('returnUrl');
      const destination = requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/';
      await this.router.navigateByUrl(destination);
    } catch (error) {
      this.error = error instanceof ServiceError && error.status === 401 ? 'El correo o la contraseña no coinciden.' : error instanceof Error ? error.message : 'No se pudo iniciar sesión.';
    } finally { this.loading = false; this.cdr.markForCheck(); }
  }
}

import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Orden, OrdenDetalle } from '../../../core/api/api-models';
import { OfflineKeyVault, OfflineVaultError, type KeySnapshot, type LocalKey } from '../../../core/offline/offline-key-vault';
import { SessionStore } from '../../../core/session/session-store';
import { OrdersService } from '../../orders/orders.service';

type LibraryState = 'checking' | 'locked' | 'ready-to-sync' | 'create-vault' | 'ready' | 'empty' | 'login' | 'offline-empty' | 'error';

@Component({
  selector: 'mobile-library-page',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <section class="library-page" aria-labelledby="library-title">
      <div class="connection-line">
        <span class="connection-dot" [class.offline]="!online()" aria-hidden="true"></span>
        <span>{{ online() ? 'En línea' : 'Sin conexión' }}</span>
        @if (vault.metadata(); as metadata) {
          <span class="sync-date">Última sincronización: {{ metadata.sincronizadoEn | date:'d MMM y, HH:mm' }}</span>
        }
      </div>

      <header class="heading-row">
        <div>
          <h1 id="library-title">Mis keys</h1>
          @if (vault.metadata(); as metadata) {
            <p>{{ metadata.cantidadKeys }} {{ metadata.cantidadKeys === 1 ? 'key guardada' : 'keys guardadas' }} en este dispositivo.</p>
          } @else {
            <p>Consulta las keys de tus compras aprobadas.</p>
          }
        </div>
        @if (session.isAuthenticated() && online() && vault.availability() === 'available' && vault.snapshot()) {
          <button class="button button-secondary sync-button" type="button" (click)="sync()" [disabled]="syncing()">
            {{ syncing() ? 'Actualizando…' : 'Actualizar' }}
          </button>
        }
      </header>

      @if (errorMessage()) { <p class="message error" role="alert">{{ errorMessage() }}</p> }

      @if (state() === 'checking') {
        <div class="state loading" aria-live="polite" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Revisando tu biblioteca local…</p></div>
      } @else if (state() === 'locked') {
        <form class="vault-form" [formGroup]="unlockForm" (ngSubmit)="unlock()" novalidate>
          <h2>Desbloquea tu biblioteca</h2>
          <p>Escribe la frase local que elegiste al guardar tus keys. No se envía a la tienda.</p>
          <label for="unlock-passphrase">Frase local</label>
          <input id="unlock-passphrase" type="password" formControlName="passphrase" autocomplete="current-password" [attr.aria-invalid]="unlockError() ? 'true' : null" />
          @if (unlockError()) { <small class="field-error">{{ unlockError() }}</small> }
          <button class="button button-primary" type="submit" [disabled]="unlocking()">{{ unlocking() ? 'Desbloqueando…' : 'Desbloquear' }}</button>
        </form>
      } @else if (state() === 'ready-to-sync') {
        <section class="state">
          <h2>Esta biblioteca aún no está guardada aquí</h2>
          <p>Conéctate y sincroniza tus compras para consultar las keys desde este dispositivo.</p>
          <button class="button button-primary" type="button" (click)="sync()" [disabled]="syncing()">{{ syncing() ? 'Buscando tus compras…' : 'Sincronizar mis keys' }}</button>
        </section>
      } @else if (state() === 'create-vault') {
        <form class="vault-form" [formGroup]="createForm" (ngSubmit)="createVault()" novalidate>
          <h2>Guarda una copia cifrada</h2>
          <p>Elige una frase de al menos 12 caracteres. Se usa solo en este dispositivo para cifrar tus keys.</p>
          <label for="new-passphrase">Frase local</label>
          <input id="new-passphrase" type="password" formControlName="passphrase" autocomplete="new-password" [attr.aria-invalid]="createError('passphrase') ? 'true' : null" aria-describedby="passphrase-help" />
          <small id="passphrase-help" class="field-hint">Usa una frase que puedas recordar. La tienda no puede recuperarla.</small>
          @if (createError('passphrase')) { <small class="field-error">{{ createError('passphrase') }}</small> }
          <label for="confirm-passphrase">Repite la frase</label>
          <input id="confirm-passphrase" type="password" formControlName="confirmar" autocomplete="new-password" [attr.aria-invalid]="createError('confirmar') ? 'true' : null" />
          @if (createError('confirmar')) { <small class="field-error">{{ createError('confirmar') }}</small> }
          <button class="button button-primary" type="submit" [disabled]="savingVault()">{{ savingVault() ? 'Cifrando…' : 'Cifrar y guardar' }}</button>
          <p class="storage-note">La copia se guarda cifrada en este navegador. No es un llavero del sistema operativo.</p>
        </form>
      } @else if (state() === 'login') {
        <section class="state">
          <h2>Entra para consultar tus compras</h2>
          @if (!online()) {
            <p>No hay una biblioteca cifrada guardada en este dispositivo. Conéctate para iniciar sesión y sincronizarla.</p>
          } @else {
            <p>Las keys se muestran solo después de iniciar sesión en la cuenta que hizo la compra.</p>
          }
          @if (online()) { <a class="button button-primary" [routerLink]="['/login']" [queryParams]="{ returnUrl: '/biblioteca' }">Iniciar sesión</a> }
        </section>
      } @else if (state() === 'offline-empty') {
        <section class="state">
          <h2>No hay una copia local disponible</h2>
          <p>Conéctate para iniciar sesión y sincronizar tus compras en este dispositivo.</p>
        </section>
      } @else if (state() === 'error') {
        <section class="state" role="alert">
          <h2>No pudimos abrir tu biblioteca</h2>
          <p>{{ errorMessage() || 'Revisa el almacenamiento de este navegador e inténtalo de nuevo.' }}</p>
          <button class="button button-secondary" type="button" (click)="initialize()">Volver a intentar</button>
        </section>
      } @else if (state() === 'empty') {
        <section class="state empty">
          <h2>Todavía no tienes keys guardadas</h2>
          <p>Cuando completes una compra, podrás sincronizar la key y consultarla aquí.</p>
          <a class="button button-primary" routerLink="/tienda">Explorar juegos</a>
        </section>
      } @else if (state() === 'ready') {
        @if (vault.availability() === 'unavailable') {
          <p class="message info">Este navegador no puede guardar una bóveda cifrada. Tus keys se consultan en línea y no quedan guardadas.</p>
        }
        <div class="keys-list">
          @for (item of displayedKeys(); track item.productoId + item.clave) {
            <article class="key-row">
              <div class="key-title"><h2>{{ item.nombreProducto }}</h2><span>Compra digital</span></div>
              <div class="key-value">
                <code>{{ revealed().has(item.clave) ? item.clave : mask(item.clave) }}</code>
                <button type="button" class="copy-button" (click)="toggleKey(item.clave)" [attr.aria-label]="revealed().has(item.clave) ? 'Ocultar key de ' + item.nombreProducto : 'Mostrar key de ' + item.nombreProducto">
                  {{ revealed().has(item.clave) ? 'Ocultar' : 'Mostrar' }}
                </button>
                @if (revealed().has(item.clave)) { <button type="button" class="copy-button" (click)="copyKey(item.clave)">Copiar</button> }
              </div>
              @if (copiedKey() === item.clave) { <small class="copy-status" role="status">Key copiada.</small> }
            </article>
          }
        </div>
        @if (vault.snapshot()) {
          <button type="button" class="lock-button" (click)="lockVault()">Bloquear biblioteca</button>
          <button type="button" class="delete-button" (click)="deleteVault()">Borrar copia local</button>
        }
      }
    </section>
  `,
  styles: [`
    .library-page { display: grid; align-content: start; gap: 1rem; }
    .connection-line { display: flex; min-height: 1.2rem; align-items: center; flex-wrap: wrap; gap: .5rem; color: var(--muted); font-size: .72rem; }
    .connection-dot { width: .48rem; height: .48rem; border-radius: 50%; background: var(--success); }
    .connection-dot.offline { background: #a56500; }
    .sync-date { margin-left: .25rem; }
    .heading-row { display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.4rem); letter-spacing: -.04em; }
    .heading-row p { margin: .35rem 0 0; color: var(--muted); font-size: .85rem; }
    .sync-button { min-height: 2.45rem; padding: .55rem .7rem; font-size: .78rem; }
    .state, .vault-form { display: grid; justify-items: start; align-content: center; gap: .7rem; padding: 1.3rem; border: 1px solid var(--line); border-radius: .95rem; background: var(--surface); }
    .state { min-height: 13rem; justify-items: center; text-align: center; }
    .state h2, .vault-form h2 { margin: 0; font-size: 1.1rem; letter-spacing: -.02em; }
    .state p, .vault-form p { max-width: 32rem; margin: 0; color: var(--muted); font-size: .86rem; line-height: 1.55; }
    .state .button { margin-top: .25rem; }
    .loading { border-style: dashed; }
    .spinner { width: 1.55rem; height: 1.55rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    .vault-form { justify-items: stretch; gap: .55rem; }
    .vault-form label { margin-top: .25rem; color: var(--muted-ink); font-size: .78rem; font-weight: 700; }
    .vault-form input { width: 100%; min-height: 2.8rem; padding: .65rem .75rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    .vault-form input[aria-invalid="true"] { border-color: var(--danger); }
    .vault-form .button { margin-top: .45rem; }
    .field-hint, .storage-note { color: var(--muted); font-size: .72rem; line-height: 1.45; }
    .storage-note { margin-top: .1rem !important; }
    .field-error, .message.error { color: var(--danger); font-size: .78rem; }
    .message { margin: 0; padding: .75rem .85rem; border-radius: .65rem; line-height: 1.45; }
    .message.error { border: 1px solid #efc8c8; background: #fff3f3; }
    .message.info { border: 1px solid var(--line); background: var(--surface); color: var(--muted-ink); font-size: .78rem; }
    .keys-list { display: grid; gap: .65rem; }
    .key-row { display: grid; gap: .65rem; padding: .85rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .key-title { display: flex; align-items: start; justify-content: space-between; gap: .6rem; }
    .key-title h2 { margin: 0; font-size: .95rem; }
    .key-title span { color: var(--muted); font-size: .68rem; }
    .key-value { display: flex; min-width: 0; align-items: center; flex-wrap: wrap; gap: .45rem; }
    .key-value code { flex: 1 1 10rem; overflow-wrap: anywhere; color: var(--ink); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: .86rem; font-variant-numeric: tabular-nums; }
    .copy-button, .lock-button, .delete-button { min-height: 2.15rem; padding: .35rem .55rem; border: 1px solid var(--line-strong); border-radius: .5rem; background: #fff; color: var(--muted-ink); font-size: .72rem; font-weight: 700; cursor: pointer; }
    .copy-button:hover, .lock-button:hover { border-color: var(--accent); color: var(--accent); }
    .copy-status { color: var(--success); font-size: .72rem; }
    .lock-button { justify-self: start; border-color: transparent; background: transparent; color: var(--accent); }
    .delete-button { justify-self: start; border-color: transparent; background: transparent; color: var(--danger); }
    @media (min-width: 760px) { .library-page { gap: 1.15rem; } .keys-list { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } .state, .vault-form { padding: 1.6rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class LibraryPage implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly orders = inject(OrdersService);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionStore);
  protected readonly vault = inject(OfflineKeyVault);

  protected readonly state = signal<LibraryState>('checking');
  protected readonly online = signal(typeof navigator === 'undefined' || navigator.onLine);
  protected readonly syncing = signal(false);
  protected readonly unlocking = signal(false);
  protected readonly savingVault = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly unlockError = signal('');
  protected readonly pendingSnapshot = signal<KeySnapshot | null>(null);
  protected readonly onlineSnapshot = signal<KeySnapshot | null>(null);
  protected readonly revealed = signal(new Set<string>());
  protected readonly copiedKey = signal('');
  protected readonly unlockForm = this.formBuilder.nonNullable.group({ passphrase: ['', Validators.required] });
  protected readonly createForm = this.formBuilder.nonNullable.group({
    passphrase: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(256)]],
    confirmar: ['', [Validators.required]],
  });

  ngOnInit(): void {
    void this.initialize();
  }

  @HostListener('window:online')
  protected handleOnline(): void {
    this.online.set(true);
    if (this.state() === 'offline-empty') this.state.set(this.session.isAuthenticated() ? 'ready-to-sync' : 'login');
  }

  @HostListener('window:offline')
  protected handleOffline(): void {
    this.online.set(false);
    if (this.state() === 'ready-to-sync') this.state.set('offline-empty');
    if (this.state() === 'login') this.state.set('offline-empty');
  }

  protected async initialize(): Promise<void> {
    this.state.set('checking');
    this.errorMessage.set('');
    try {
      await this.vault.inspect();
      if (this.vault.snapshot()) {
        this.state.set(this.vault.snapshot()!.keys.length ? 'ready' : 'empty');
      } else if (this.vault.metadata()) {
        this.state.set('locked');
      } else if (this.session.isAuthenticated() && this.online()) {
        this.state.set('ready-to-sync');
      } else if (this.online()) {
        this.state.set('login');
      } else {
        this.state.set('offline-empty');
      }
    } catch {
      this.errorMessage.set('No pudimos revisar el almacenamiento de este navegador.');
      this.state.set('error');
    }
  }

  protected async unlock(): Promise<void> {
    this.unlockError.set('');
    if (this.unlockForm.invalid) {
      this.unlockForm.markAllAsTouched();
      this.unlockError.set('Escribe la frase local para abrir la biblioteca.');
      return;
    }
    this.unlocking.set(true);
    try {
      const snapshot = await this.vault.unlock(this.unlockForm.controls.passphrase.value);
      const user = this.session.currentUser();
      if (user && user.id !== snapshot.ownerId) {
        this.vault.lock();
        this.unlockError.set('Esta biblioteca pertenece a otra cuenta. Sal de la cuenta actual y entra con la cuenta que la creó.');
        return;
      }
      this.unlockForm.reset();
      this.state.set(snapshot.keys.length ? 'ready' : 'empty');
    } catch (error: unknown) {
      this.unlockError.set(error instanceof OfflineVaultError ? error.message : 'No pudimos abrir la biblioteca local.');
    } finally {
      this.unlocking.set(false);
    }
  }

  protected sync(): void {
    this.errorMessage.set('');
    if (!this.online()) {
      this.errorMessage.set('Conéctate a internet para sincronizar las compras.');
      return;
    }
    const user = this.session.currentUser();
    if (!user || !this.session.isAuthenticated()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/biblioteca' } });
      return;
    }
    const existing = this.vault.snapshot();
    if (this.vault.metadata() && !existing) {
      this.errorMessage.set('Desbloquea la biblioteca local antes de actualizarla.');
      return;
    }
    if (existing && existing.ownerId !== user.id) {
      this.errorMessage.set('La biblioteca local pertenece a otra cuenta.');
      return;
    }

    this.syncing.set(true);
    this.loadSnapshot(user.id).subscribe({
      next: (snapshot) => {
        this.syncing.set(false);
        if (this.vault.availability() === 'available') {
          if (this.vault.snapshot()) {
            this.vault.update(snapshot).then(() => this.finishSync(snapshot)).catch(() => {
              this.errorMessage.set('No pudimos guardar la actualización cifrada. Revisa el almacenamiento e inténtalo de nuevo.');
            });
          } else {
            this.pendingSnapshot.set(snapshot);
            this.state.set('create-vault');
          }
        } else {
          this.onlineSnapshot.set(snapshot);
          this.state.set(snapshot.keys.length ? 'ready' : 'empty');
        }
      },
      error: (error: unknown) => {
        this.syncing.set(false);
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos sincronizar tus compras.'));
      },
    });
  }

  protected async createVault(): Promise<void> {
    this.createForm.markAllAsTouched();
    if (this.createForm.invalid || this.createForm.controls.passphrase.value !== this.createForm.controls.confirmar.value) return;
    const snapshot = this.pendingSnapshot();
    if (!snapshot) {
      this.errorMessage.set('Primero sincroniza tus compras.');
      return;
    }
    this.savingVault.set(true);
    this.errorMessage.set('');
    try {
      await this.vault.create(this.createForm.controls.passphrase.value, snapshot);
      this.createForm.reset();
      this.pendingSnapshot.set(null);
      this.finishSync(snapshot);
    } catch (error: unknown) {
      this.errorMessage.set(error instanceof OfflineVaultError ? error.message : 'No pudimos guardar la bóveda local.');
    } finally {
      this.savingVault.set(false);
    }
  }

  protected createError(field: 'passphrase' | 'confirmar'): string {
    const control = this.createForm.controls[field];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Este campo es obligatorio.';
    if (field === 'passphrase' && control.hasError('minlength')) return 'Usa al menos 12 caracteres.';
    if (control.hasError('maxlength')) return 'La frase es demasiado larga.';
    if (field === 'confirmar' && this.createForm.controls.passphrase.value !== control.value) return 'Las frases no coinciden.';
    return '';
  }

  protected displayedKeys(): LocalKey[] {
    return this.vault.snapshot()?.keys ?? this.onlineSnapshot()?.keys ?? [];
  }

  protected mask(key: string): string {
    return key.replace(/[A-Z0-9]/gi, '•');
  }

  protected toggleKey(key: string): void {
    this.revealed.update((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  protected async copyKey(key: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(key);
      this.copiedKey.set(key);
    } catch {
      this.errorMessage.set('No pudimos copiar la key. Muéstrala y selecciónala para copiarla.');
    }
  }

  protected lockVault(): void {
    this.vault.lock();
    this.revealed.set(new Set());
    this.state.set('locked');
  }

  protected deleteVault(): void {
    if (!window.confirm('Se borrará la copia cifrada de este dispositivo. Podrás sincronizarla de nuevo con internet. ¿Continuar?')) return;
    void this.vault.clear().then(() => {
      this.revealed.set(new Set());
      this.state.set(this.online() ? (this.session.isAuthenticated() ? 'ready-to-sync' : 'login') : 'offline-empty');
    }).catch((error: unknown) => {
      this.errorMessage.set(error instanceof OfflineVaultError ? error.message : 'No pudimos borrar la copia local.');
    });
  }

  private loadSnapshot(ownerId: string): Observable<KeySnapshot> {
    return this.orders.list().pipe(
      map((orders: Orden[]) => orders.filter((order) => order.estado === 'COMPLETADA')),
      switchMap((orders) => orders.length ? forkJoin(orders.map((order) => this.orders.detail(order.id))) : of([] as OrdenDetalle[])),
      map((details) => {
        const keys = details.flatMap((order) => order.keys
          .filter((key) => key.estado === 'VENDIDA')
          .map((key) => ({
            productoId: key.productoId,
            nombreProducto: order.detalles.find((item) => item.productoId === key.productoId)?.nombreProducto ?? 'Videojuego',
            clave: key.clave,
          })));
        return { ownerId, sincronizadoEn: new Date().toISOString(), keys };
      }),
    );
  }

  private finishSync(snapshot: KeySnapshot): void {
    this.onlineSnapshot.set(null);
    this.errorMessage.set('');
    this.state.set(snapshot.keys.length ? 'ready' : 'empty');
    this.revealed.set(new Set());
  }
}

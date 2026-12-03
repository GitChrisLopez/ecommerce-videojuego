import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Categoria, CrearResena, Genero, Producto, Resena } from '../../../core/api/api-models';
import { SessionStore } from '../../../core/session/session-store';
import { CartService } from '../../cart/cart.service';
import { ProductDetailService } from '../product-detail.service';

@Component({
  selector: 'mobile-product-detail-page',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    @if (state() === 'loading') {
      <section class="state loading" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Cargando el juego…</p></section>
    } @else if (state() === 'not-found') {
      <section class="state"><h1>No encontramos ese juego</h1><p>Revisa el enlace o vuelve a la tienda.</p><a class="button button-primary" routerLink="/tienda">Ir a la tienda</a></section>
    } @else if (state() === 'error') {
      <section class="state" role="alert"><h1>No pudimos cargar el juego</h1><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadProduct()">Volver a intentar</button></section>
    } @else if (product(); as game) {
      <a class="back-link" routerLink="/tienda">Volver a la tienda</a>
      <section class="product-detail" aria-labelledby="product-title">
        <div class="gallery">
          @if (selectedImage() && !imageFailed()) {
            <img class="main-image" [src]="selectedImage()" [alt]="'Portada de ' + game.nombre" (error)="imageFailed.set(true)" />
          } @else {
            <div class="image-fallback" aria-label="Imagen no disponible">{{ game.nombre.slice(0, 1) }}</div>
          }
          @if (game.imagenes.length > 1) {
            <div class="thumbnails" aria-label="Imágenes del juego">
              @for (image of game.imagenes; track image) {
                <button type="button" [class.selected]="selectedImage() === image" [attr.aria-label]="'Ver otra imagen de ' + game.nombre" (click)="selectedImage.set(image); imageFailed.set(false)"><img [src]="image" alt="" loading="lazy" /></button>
              }
            </div>
          }
        </div>
        <div class="product-info">
          <p class="rating">{{ game.clasificacionEdad.sistema }} · {{ game.clasificacionEdad.valor }}</p>
          <h1 id="product-title">{{ game.nombre }}</h1>
          <p class="description">{{ game.descripcion }}</p>
          <div class="taxonomies">
            @for (categoryId of game.categoriaIds; track categoryId) { <span>{{ categoryName(categoryId) }}</span> }
            @for (genreId of game.generoIds; track genreId) { <span>{{ genreName(genreId) }}</span> }
          </div>
          <div class="purchase-line"><strong>{{ price(game.precioCentavos) }}</strong><span [class.unavailable]="game.keysDisponibles === 0">{{ game.keysDisponibles ? game.keysDisponibles + ' keys disponibles' : 'Sin keys disponibles' }}</span></div>
          @if (purchaseMessage()) { <p class="form-alert" [class.success]="purchaseSuccess()" role="status">{{ purchaseMessage() }}</p> }
          <form class="add-form" [formGroup]="quantityForm" (ngSubmit)="addToCart()" novalidate>
            <div class="field"><label for="quantity">Cantidad</label><input id="quantity" type="number" min="1" max="10" formControlName="cantidad" [attr.aria-invalid]="quantityError() ? 'true' : null" aria-describedby="quantity-error" />@if (quantityError()) { <small id="quantity-error" class="field-error">{{ quantityError() }}</small> }</div>
            <button class="button button-primary" type="submit" [disabled]="adding() || !game.activo || game.keysDisponibles === 0">{{ adding() ? 'Agregando…' : 'Agregar al carrito' }}</button>
          </form>
          @if (!session.isAuthenticated()) { <p class="login-note">Para agregar este juego, <a [routerLink]="['/login']" [queryParams]="{ returnUrl: '/juegos/' + game.id }">inicia sesión</a>.</p> }
          @if (!game.activo) { <p class="form-alert">Este juego ya no está disponible para compra.</p> }
        </div>
      </section>

      <section class="reviews" aria-labelledby="reviews-title">
        <div class="section-heading"><h2 id="reviews-title">Reseñas</h2><span>{{ reviews().length }}</span></div>
        @if (reviewState() === 'loading') {
          <p class="secondary-state" aria-live="polite">Cargando reseñas…</p>
        } @else if (reviewState() === 'error') {
          <div class="secondary-state" role="alert"><p>{{ reviewError() }}</p><button class="text-button" type="button" (click)="loadReviews(game.id)">Intentar de nuevo</button></div>
        } @else if (reviewState() === 'empty') {
          <p class="secondary-state">Este juego aún no tiene reseñas.</p>
        } @else {
          <div class="review-list">
            @for (review of reviews(); track review.id) {
              <article class="review-row"><div class="review-heading"><strong>{{ review.calificacion }} de 5</strong><time [dateTime]="review.fecha">{{ review.fecha | date:'d MMM y' }}</time></div><p>{{ review.comentario }}</p></article>
            }
          </div>
        }

        @if (session.isAuthenticated()) {
          <form class="review-form" [formGroup]="reviewForm" (ngSubmit)="createReview(game.id)" novalidate>
            <h3>Escribe una reseña</h3>
            <div class="field"><label for="rating">Calificación</label><select id="rating" formControlName="calificacion"><option value="">Elige de 1 a 5</option><option [ngValue]="5">5 · Excelente</option><option [ngValue]="4">4 · Muy bueno</option><option [ngValue]="3">3 · Bueno</option><option [ngValue]="2">2 · Regular</option><option [ngValue]="1">1 · No me gustó</option></select>@if (reviewFieldError('calificacion')) { <small class="field-error">{{ reviewFieldError('calificacion') }}</small> }</div>
            <div class="field"><label for="comment">Tu comentario</label><textarea id="comment" rows="4" formControlName="comentario" maxlength="1000" [attr.aria-invalid]="reviewFieldError('comentario') ? 'true' : null" aria-describedby="comment-error"></textarea>@if (reviewFieldError('comentario')) { <small id="comment-error" class="field-error">{{ reviewFieldError('comentario') }}</small> }</div>
            @if (reviewMessage()) { <p class="form-alert" [class.success]="reviewSuccess()" role="alert">{{ reviewMessage() }}</p> }
            <button class="button button-secondary" type="submit" [disabled]="submittingReview()">{{ submittingReview() ? 'Enviando…' : 'Publicar reseña' }}</button>
            <p class="review-rule">Solo puedes reseñar un juego después de completar una compra aprobada.</p>
          </form>
        } @else {
          <p class="login-note"><a [routerLink]="['/login']" [queryParams]="{ returnUrl: '/juegos/' + game.id }">Inicia sesión</a> para escribir una reseña. La tienda verificará que hayas comprado el juego.</p>
        }
      </section>
    }
  `,
  styles: [`
    .back-link { display: inline-flex; margin-bottom: 1rem; color: var(--muted-ink); font-size: .8rem; font-weight: 700; text-decoration: none; }
    .back-link:hover { color: var(--accent); text-decoration: underline; text-underline-offset: .2em; }
    .product-detail { display: grid; gap: 1.15rem; }
    .gallery { min-width: 0; }
    .main-image, .image-fallback { display: block; width: 100%; aspect-ratio: 16/10; border-radius: 1rem; background: #e7e8ef; object-fit: cover; }
    .image-fallback { display: grid; place-items: center; color: var(--accent); font-size: 4rem; font-weight: 800; }
    .thumbnails { display: flex; gap: .5rem; overflow-x: auto; margin-top: .55rem; }
    .thumbnails button { width: 4.4rem; flex: 0 0 auto; padding: .18rem; border: 1px solid var(--line); border-radius: .55rem; background: #fff; cursor: pointer; }
    .thumbnails button.selected { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
    .thumbnails img { display: block; width: 100%; aspect-ratio: 4/3; border-radius: .38rem; object-fit: cover; }
    .product-info { display: grid; align-content: start; gap: .7rem; }
    .rating { margin: 0; color: var(--muted); font-size: .75rem; font-weight: 700; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.5rem); letter-spacing: -.045em; line-height: 1.08; }
    .description { margin: 0; color: var(--muted-ink); font-size: .9rem; line-height: 1.65; white-space: pre-line; }
    .taxonomies { display: flex; flex-wrap: wrap; gap: .4rem; }
    .taxonomies span { padding: .25rem .5rem; border: 1px solid var(--line); border-radius: .4rem; color: var(--muted-ink); font-size: .7rem; }
    .purchase-line { display: flex; align-items: baseline; justify-content: space-between; gap: .6rem; padding-block: .55rem; border-top: 1px solid var(--line); }
    .purchase-line strong { font-size: 1.45rem; font-variant-numeric: tabular-nums; }
    .purchase-line span { color: var(--success); font-size: .75rem; font-weight: 700; text-align: right; }
    .purchase-line span.unavailable { color: var(--danger); }
    .add-form { display: flex; align-items: end; gap: .6rem; }
    .field { display: grid; min-width: 0; flex: 1; gap: .35rem; }
    .field label { color: var(--muted-ink); font-size: .76rem; font-weight: 700; }
    input, select, textarea { width: 100%; min-height: 2.65rem; padding: .6rem .7rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    textarea { resize: vertical; }
    input[aria-invalid="true"], textarea[aria-invalid="true"] { border-color: var(--danger); }
    .add-form .button { flex: 1.2; min-height: 2.65rem; }
    .field-error { color: var(--danger); font-size: .72rem; }
    .login-note, .review-rule { margin: 0; color: var(--muted); font-size: .78rem; line-height: 1.5; }
    .login-note a { font-weight: 700; }
    .form-alert { margin: 0; padding: .65rem .75rem; border: 1px solid #efc8c8; border-radius: .6rem; background: #fff3f3; color: #842e2e; font-size: .78rem; line-height: 1.45; }
    .form-alert.success { border-color: #b8dfcd; background: #eef9f2; color: #176542; }
    .reviews { display: grid; gap: .7rem; margin-top: 1.8rem; }
    .section-heading { display: flex; align-items: center; justify-content: space-between; padding-bottom: .5rem; border-bottom: 1px solid var(--line); }
    .section-heading h2 { margin: 0; font-size: 1.25rem; }
    .section-heading span { color: var(--muted); font-size: .75rem; font-variant-numeric: tabular-nums; }
    .review-list { display: grid; gap: .55rem; }
    .review-row { padding: .75rem; border: 1px solid var(--line); border-radius: .75rem; background: var(--surface); }
    .review-heading { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
    .review-heading strong { font-size: .8rem; }
    time { color: var(--muted); font-size: .7rem; }
    .review-row p { margin: .45rem 0 0; color: var(--muted-ink); font-size: .82rem; line-height: 1.55; white-space: pre-line; }
    .secondary-state { margin: 0; color: var(--muted); font-size: .82rem; line-height: 1.5; }
    .secondary-state p { margin: 0; }
    .text-button { padding: .3rem .1rem; border: 0; background: transparent; color: var(--accent); font-size: .75rem; font-weight: 700; cursor: pointer; }
    .review-form { display: grid; gap: .7rem; margin-top: .45rem; padding: 1rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .review-form h3 { margin: 0; font-size: 1rem; }
    .loading, .state { display: grid; min-height: 14rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.4rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: #fff; text-align: center; }
    .state h1 { font-size: 1.35rem; }
    .state p, .loading p { margin: 0; color: var(--muted); font-size: .85rem; line-height: 1.5; }
    .spinner { width: 1.45rem; height: 1.45rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (min-width: 760px) { .product-detail { grid-template-columns: minmax(0, 1.1fr) minmax(18rem, .9fr); gap: 1.7rem; align-items: start; } .reviews { margin-top: 2.4rem; } .review-form { max-width: 38rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class ProductDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);
  private readonly detailService = inject(ProductDetailService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionStore);

  protected readonly state = signal<'loading' | 'ready' | 'not-found' | 'error'>('loading');
  protected readonly reviewState = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly product = signal<Producto | null>(null);
  protected readonly categories = signal<Categoria[]>([]);
  protected readonly genres = signal<Genero[]>([]);
  protected readonly reviews = signal<Resena[]>([]);
  protected readonly selectedImage = signal('');
  protected readonly imageFailed = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly reviewError = signal('');
  protected readonly reviewMessage = signal('');
  protected readonly reviewSuccess = signal(false);
  protected readonly purchaseMessage = signal('');
  protected readonly purchaseSuccess = signal(false);
  protected readonly adding = signal(false);
  protected readonly submittingReview = signal(false);
  protected readonly quantityForm = this.formBuilder.nonNullable.group({ cantidad: [1, [Validators.required, Validators.min(1), Validators.max(10)]] });
  protected readonly reviewForm = this.formBuilder.nonNullable.group({
    calificacion: ['', Validators.required],
    comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    this.loadProduct();
    this.loadTaxonomies();
  }

  protected loadProduct(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.state.set('not-found'); return; }
    this.state.set('loading');
    this.detailService.product(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.selectedImage.set(product.imagenes[0] ?? '');
        this.state.set('ready');
        this.loadReviews(product.id);
      },
      error: (error: unknown) => {
        if (error && typeof error === 'object' && 'status' in error && error.status === 404) this.state.set('not-found');
        else { this.errorMessage.set(mensajeAmigable(error, 'No pudimos cargar el juego.')); this.state.set('error'); }
      },
    });
  }

  protected loadReviews(productId: string): void {
    this.reviewState.set('loading');
    this.reviewError.set('');
    this.detailService.reviews(productId).subscribe({
      next: (reviews) => { this.reviews.set(reviews); this.reviewState.set(reviews.length ? 'ready' : 'empty'); },
      error: (error: unknown) => { this.reviewError.set(mensajeAmigable(error, 'No pudimos cargar las reseñas.')); this.reviewState.set('error'); },
    });
  }

  protected addToCart(): void {
    this.purchaseMessage.set('');
    const game = this.product();
    if (!game) return;
    if (this.quantityForm.invalid) { this.quantityForm.markAllAsTouched(); return; }
    if (!this.session.isAuthenticated()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: `/juegos/${game.id}` } });
      return;
    }
    this.adding.set(true);
    this.cart.addItem({ productoId: game.id, cantidad: this.quantityForm.controls.cantidad.value }).subscribe({
      next: () => { this.adding.set(false); this.purchaseSuccess.set(true); this.purchaseMessage.set('Juego agregado al carrito.'); },
      error: (error: unknown) => { this.adding.set(false); this.purchaseSuccess.set(false); this.purchaseMessage.set(mensajeAmigable(error)); },
    });
  }

  protected createReview(productId: string): void {
    this.reviewMessage.set('');
    if (this.reviewForm.invalid) { this.reviewForm.markAllAsTouched(); return; }
    const request: CrearResena = { productoId: productId, calificacion: Number(this.reviewForm.controls.calificacion.value), comentario: this.reviewForm.controls.comentario.value.trim() };
    this.submittingReview.set(true);
    this.detailService.createReview(request).subscribe({
      next: (review) => {
        this.submittingReview.set(false);
        this.reviewSuccess.set(true);
        this.reviewMessage.set('Tu reseña se publicó.');
        this.reviewForm.reset({ calificacion: '', comentario: '' });
        this.reviews.update((current) => [review, ...current]);
        this.reviewState.set('ready');
      },
      error: (error: unknown) => {
        this.submittingReview.set(false);
        this.reviewSuccess.set(false);
        this.reviewMessage.set(mensajeAmigable(error, 'No pudimos publicar la reseña.'));
      },
    });
  }

  protected quantityError(): string {
    const control = this.quantityForm.controls.cantidad;
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required') || control.hasError('min')) return 'Elige una cantidad desde 1.';
    if (control.hasError('max')) return 'Puedes agregar hasta 10 unidades.';
    return '';
  }

  protected reviewFieldError(field: 'calificacion' | 'comentario'): string {
    const control = this.reviewForm.controls[field];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return field === 'calificacion' ? 'Elige una calificación.' : 'Escribe un comentario.';
    if (control.hasError('minlength')) return 'Escribe al menos 10 caracteres.';
    if (control.hasError('maxlength')) return 'El comentario no puede superar 1000 caracteres.';
    return '';
  }

  protected categoryName(id: string): string { return this.categories().find((item) => item.id === id)?.nombre ?? ''; }
  protected genreName(id: string): string { return this.genres().find((item) => item.id === id)?.nombre ?? ''; }
  protected price(cents: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100); }

  private loadTaxonomies(): void {
    this.detailService.categories().subscribe({ next: (items) => this.categories.set(items), error: () => undefined });
    this.detailService.genres().subscribe({ next: (items) => this.genres.set(items), error: () => undefined });
  }
}

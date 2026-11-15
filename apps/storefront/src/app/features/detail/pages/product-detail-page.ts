import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StoreApiError, mensajeAmigable } from '../../../core/api/api-client.service';
import type { Categoria, Genero, Producto, Resena } from '../../../core/api/api-models';
import { SessionNotice } from '../../../core/session/session-notice';
import { SessionStore } from '../../../core/session/session-store';
import { CartService } from '../../cart/cart.service';
import { ProductDetailService } from '../product-detail.service';

@Component({
  selector: 'store-product-detail-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    @if (state() === 'loading') {
      <section class="detail-loading" role="status" aria-live="polite"><span class="loader"></span><p>Cargando información del juego…</p></section>
    } @else if (state() === 'error') {
      <section class="state-card" role="alert"><span class="state-icon">!</span><h1>No pudimos cargar este juego</h1><p>{{ errorMessage() }}</p><a class="button button-secondary" routerLink="/">Volver al catálogo</a></section>
    } @else if (product(); as game) {
      <nav class="breadcrumbs" aria-label="Ruta de navegación"><a routerLink="/">Catálogo</a><span aria-hidden="true">/</span><span>{{ game.nombre }}</span></nav>
      <article class="product-detail">
        <section class="gallery" aria-label="Imágenes del juego">
          <div class="main-image"><img [src]="game.imagenes[activeImage()] || game.imagenes[0]" [alt]="'Imagen de ' + game.nombre" /></div>
          @if (game.imagenes.length > 1) {
            <div class="thumbnails" aria-label="Seleccionar imagen">
              @for (image of game.imagenes; track image; let index = $index) {
                <button type="button" [class.selected]="activeImage() === index" (click)="activeImage.set(index)" [attr.aria-label]="'Ver imagen ' + (index + 1)"><img [src]="image" [alt]="''" /></button>
              }
            </div>
          }
        </section>
        <section class="product-info" aria-labelledby="product-title">
          <div class="meta-row"><span class="classification">{{ game.clasificacionEdad.sistema }} {{ game.clasificacionEdad.valor }}</span><span class="stock"><span aria-hidden="true">●</span> {{ game.keysDisponibles }} keys disponibles</span></div>
          <h1 id="product-title">{{ game.nombre }}</h1>
          <p class="description">{{ game.descripcion }}</p>
          <div class="taxonomy">
            @if (categoryNames().length) { <div><span class="taxonomy-label">Categorías</span><span>{{ categoryNames().join(' · ') }}</span></div> }
            @if (genreNames().length) { <div><span class="taxonomy-label">Géneros</span><span>{{ genreNames().join(' · ') }}</span></div> }
            @if (taxonomyError()) { <p class="subtle-error">{{ taxonomyError() }}</p> }
          </div>
          <div class="purchase-box">
            <div><span class="price-label">Precio digital</span><strong class="price">{{ price(game.precioCentavos) }}</strong></div>
            <label class="quantity-field" for="quantity">Cantidad<select id="quantity" [value]="quantity()" (change)="setQuantity($event)">@for (amount of quantities(); track amount) { <option [value]="amount">{{ amount }}</option> }</select></label>
            <button class="button button-primary add-button" type="button" [disabled]="adding() || game.keysDisponibles < 1" (click)="addToCart(game)">{{ adding() ? 'Agregando…' : 'Añadir al carrito' }}</button>
            @if (cartMessage()) { <p class="cart-message" role="status">{{ cartMessage() }}</p> }
            <a class="cart-link" routerLink="/carrito">Ver mi carrito <span aria-hidden="true">→</span></a>
          </div>
          <p class="digital-note"><span aria-hidden="true">✓</span> Producto digital. Tus keys estarán en el detalle del pedido después del pago aprobado.</p>
        </section>
      </article>

      <section class="reviews-section" aria-labelledby="reviews-title">
        <div class="reviews-heading"><div><p class="eyebrow">OPINIONES</p><h2 id="reviews-title">Reseñas de jugadores</h2></div><span class="review-count">{{ reviews().length }} {{ reviews().length === 1 ? 'reseña' : 'reseñas' }}</span></div>
        @if (session.isAuthenticated()) {
          <div class="review-form-card">
            <h3>Comparte tu experiencia</h3>
            <p class="review-hint">Para publicar una reseña necesitas haber comprado este juego.</p>
            @if (reviewSuccess()) { <p class="success-message" role="status">{{ reviewSuccess() }}</p> }
            @if (reviewError()) { <p class="form-alert" role="alert">{{ reviewError() }}</p> }
            <form [formGroup]="reviewForm" (ngSubmit)="submitReview(game.id)" novalidate>
              <div class="field rating-field"><label for="rating">Calificación</label><select id="rating" formControlName="calificacion"><option [ngValue]="5">★★★★★ · Excelente</option><option [ngValue]="4">★★★★☆ · Muy bueno</option><option [ngValue]="3">★★★☆☆ · Bueno</option><option [ngValue]="2">★★☆☆☆ · Regular</option><option [ngValue]="1">★☆☆☆☆ · Malo</option></select>@if (reviewForm.controls.calificacion.touched && reviewForm.controls.calificacion.invalid) { <small class="field-error">Selecciona una calificación del 1 al 5.</small> }</div>
              <div class="field"><label for="review-comment">Tu reseña</label><textarea id="review-comment" rows="4" maxlength="2000" formControlName="comentario" placeholder="¿Qué te pareció el juego?" [attr.aria-invalid]="commentError() ? 'true' : null" [attr.aria-describedby]="commentError() ? 'comment-error' : null"></textarea>@if (commentError()) { <small id="comment-error" class="field-error">{{ commentError() }}</small> }<small class="character-count">{{ reviewForm.controls.comentario.value.length }}/2000</small></div>
              <button class="button button-primary" type="submit" [disabled]="sendingReview()">{{ sendingReview() ? 'Publicando…' : 'Publicar reseña' }}</button>
            </form>
          </div>
        } @else {
          <div class="review-signin"><p>¿Ya compraste este juego? Inicia sesión para escribir una reseña.</p><a class="button button-secondary" [routerLink]="['/login']" [queryParams]="{ returnUrl: router.url }">Iniciar sesión</a></div>
        }

        @if (reviewState() === 'loading') {
          <p class="review-loading" role="status">Cargando reseñas…</p>
        } @else if (reviewState() === 'error') {
          <div class="review-empty"><p>{{ reviewsError() }}</p><button type="button" class="text-button" (click)="loadReviews(game.id)">Volver a intentar</button></div>
        } @else if (reviewState() === 'empty') {
          <div class="review-empty"><span aria-hidden="true">✦</span><h3>Aún no hay reseñas</h3><p>Sé la primera persona en compartir su experiencia.</p></div>
        } @else {
          <div class="review-list">
            @for (review of reviews(); track review.id) {
              <article class="review-card"><div class="review-top"><span class="review-stars" [attr.aria-label]="review.calificacion + ' de 5 estrellas'">{{ stars(review.calificacion) }}</span><time [attr.datetime]="review.fecha">{{ formatDate(review.fecha) }}</time></div><p>{{ review.comentario }}</p><small>Compra verificada</small></article>
            }
          </div>
        }
      </section>
    }
  `,
  styles: [`
    .detail-loading { min-height: 25rem; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--muted); }
    .loader { width: 2.2rem; aspect-ratio: 1; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .breadcrumbs { display: flex; align-items: center; gap: .55rem; margin: 1.2rem 0 1rem; color: var(--muted); font-size: .82rem; }
    .breadcrumbs a { text-decoration: none; font-weight: 700; }
    .product-detail { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(19rem, .9fr); gap: clamp(1.5rem, 4vw, 3.4rem); padding: 1.1rem 0 3.1rem; }
    .gallery { min-width: 0; }
    .main-image { overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #e9eaf1; }
    .main-image img { display: block; width: 100%; aspect-ratio: 16/10; object-fit: cover; }
    .thumbnails { display: flex; gap: .65rem; margin-top: .65rem; }
    .thumbnails button { width: 5.5rem; padding: 0; overflow: hidden; border: 2px solid transparent; border-radius: .65rem; background: transparent; cursor: pointer; }
    .thumbnails button.selected { border-color: var(--accent); }
    .thumbnails img { display: block; width: 100%; aspect-ratio: 16/10; object-fit: cover; }
    .product-info { padding-top: .35rem; }
    .meta-row { display: flex; align-items: center; justify-content: space-between; gap: .8rem; flex-wrap: wrap; }
    .classification { padding: .32rem .55rem; border: 1px solid var(--line-strong); border-radius: .5rem; color: var(--muted-ink); font-size: .73rem; font-weight: 800; }
    .stock { color: var(--success); font-size: .8rem; font-weight: 700; }
    .stock span { font-size: .6rem; }
    h1 { margin: .9rem 0 .7rem; font-size: clamp(2.1rem, 4.2vw, 3.3rem); letter-spacing: -.05em; line-height: 1.05; }
    .description { margin: 0; color: var(--muted); font-size: 1rem; line-height: 1.7; }
    .taxonomy { display: grid; gap: .65rem; margin: 1.25rem 0; }
    .taxonomy > div { display: flex; gap: .75rem; color: var(--muted-ink); font-size: .85rem; }
    .taxonomy-label { min-width: 5.2rem; color: var(--muted); font-weight: 700; }
    .subtle-error { margin: 0; color: var(--muted); font-size: .8rem; }
    .purchase-box { padding: 1.15rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; box-shadow: 0 8px 25px rgb(24 30 52 / 4%); }
    .price-label { display: block; color: var(--muted); font-size: .76rem; }
    .price { display: block; margin-top: .15rem; font-size: 1.75rem; letter-spacing: -.03em; }
    .quantity-field { display: grid; grid-template-columns: 1fr 5rem; align-items: center; gap: .75rem; margin-top: 1rem; color: var(--muted-ink); font-size: .86rem; font-weight: 700; }
    .quantity-field select { min-height: 2.55rem; padding: .5rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: white; }
    .add-button { width: 100%; margin-top: .8rem; }
    .cart-message { margin: .7rem 0 0; color: var(--success); font-size: .84rem; font-weight: 700; }
    .cart-link { display: block; margin-top: .75rem; color: var(--accent); font-size: .82rem; font-weight: 700; text-align: center; text-decoration: none; }
    .digital-note { display: flex; gap: .45rem; margin: .9rem 0 0; color: var(--muted); font-size: .76rem; line-height: 1.5; }
    .digital-note span { color: var(--success); font-weight: 900; }
    .reviews-section { padding: 2rem 0 4rem; border-top: 1px solid var(--line); }
    .reviews-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.1rem; }
    .reviews-heading h2 { margin: .3rem 0 0; font-size: 1.65rem; letter-spacing: -.035em; }
    .review-count { color: var(--muted); font-size: .82rem; }
    .review-form-card, .review-signin { margin-bottom: 1.3rem; padding: 1.2rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .review-form-card h3 { margin: 0; font-size: 1.05rem; }
    .review-hint, .review-signin p { margin: .35rem 0 1rem; color: var(--muted); font-size: .84rem; }
    .review-signin { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .review-signin p { margin: 0; }
    .field { display: grid; gap: .4rem; margin-bottom: .9rem; }
    .field label { color: var(--muted-ink); font-size: .84rem; font-weight: 700; }
    .field select, .field textarea { width: 100%; padding: .7rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    .field textarea { resize: vertical; line-height: 1.5; }
    .rating-field { max-width: 19rem; }
    .field-error { color: var(--danger); font-size: .8rem; }
    .character-count { color: var(--muted); font-size: .73rem; text-align: right; }
    .form-alert, .success-message { margin: 0 0 .8rem; padding: .7rem .85rem; border-radius: .6rem; font-size: .84rem; }
    .form-alert { border: 1px solid #efc8c8; background: #fff3f3; color: #842e2e; }
    .success-message { border: 1px solid #b8dfca; background: #eef9f2; color: #24613e; }
    .review-empty { padding: 1.6rem; border: 1px dashed var(--line-strong); border-radius: var(--radius-lg); color: var(--muted); text-align: center; }
    .review-empty > span { color: var(--accent); font-size: 1.2rem; }
    .review-empty h3 { margin: .45rem 0 .2rem; color: var(--ink); font-size: 1rem; }
    .review-empty p { margin: .2rem 0; font-size: .85rem; }
    .text-button { margin-top: .35rem; border: 0; background: none; color: var(--accent); font-weight: 700; cursor: pointer; }
    .review-list { display: grid; gap: .8rem; }
    .review-card { padding: 1rem 1.1rem; border: 1px solid var(--line); border-radius: .9rem; background: white; }
    .review-top { display: flex; justify-content: space-between; gap: 1rem; }
    .review-stars { color: #b77b07; letter-spacing: .05em; }
    .review-top time { color: var(--muted); font-size: .76rem; }
    .review-card p { margin: .6rem 0; color: var(--muted-ink); line-height: 1.6; white-space: pre-line; }
    .review-card small { color: var(--muted); font-size: .74rem; }
    .review-loading { color: var(--muted); }
    @media (max-width: 760px) { .product-detail { grid-template-columns: 1fr; gap: 1.25rem; } .product-info { padding: 0; } }
    @media (max-width: 520px) { .review-signin { align-items: flex-start; flex-direction: column; } .reviews-heading h2 { font-size: 1.4rem; } }
    @media (prefers-reduced-motion: reduce) { .loader { animation: none; } }
  `],
})
export class ProductDetailPage implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ProductDetailService);
  private readonly cart = inject(CartService);
  private readonly session = inject(SessionStore);
  private readonly notice = inject(SessionNotice);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly product = signal<Producto | null>(null);
  protected readonly categoryNames = signal<string[]>([]);
  protected readonly genreNames = signal<string[]>([]);
  protected readonly taxonomyError = signal('');
  protected readonly activeImage = signal(0);
  protected readonly quantity = signal(1);
  protected readonly adding = signal(false);
  protected readonly cartMessage = signal('');
  protected readonly errorMessage = signal('');
  protected readonly reviews = signal<Resena[]>([]);
  protected readonly reviewState = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly reviewsError = signal('');
  protected readonly sendingReview = signal(false);
  protected readonly reviewError = signal('');
  protected readonly reviewSuccess = signal('');
  protected readonly quantities = computed(() => Array.from({ length: Math.min(this.product()?.keysDisponibles ?? 1, 10) }, (_, index) => index + 1));
  protected readonly reviewForm = this.formBuilder.nonNullable.group({
    calificacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comentario: ['', [Validators.required, Validators.maxLength(2000)]],
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) { void this.router.navigateByUrl('/no-encontrado'); return; }
      this.loadProduct(id);
    });
  }

  protected setQuantity(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.quantity.set(value);
  }

  protected addToCart(game: Producto): void {
    if (!this.session.isAuthenticated()) {
      const returnUrl = `${this.router.url.split('?')[0]}?agregar=1&cantidad=${this.quantity()}`;
      void this.router.navigate(['/login'], { queryParams: { returnUrl } });
      this.notice.show('Inicia sesión para guardar este juego; después volverás aquí y se agregará al carrito.');
      return;
    }
    this.adding.set(true);
    this.cart.addItem({ productoId: game.id, cantidad: this.quantity() }).subscribe({
      next: () => {
        this.adding.set(false);
        this.cartMessage.set('Listo, agregamos el juego a tu carrito.');
      },
      error: (error: unknown) => {
        this.adding.set(false);
        this.cartMessage.set(mensajeAmigable(error, 'No pudimos agregar el juego al carrito.'));
      },
    });
  }

  protected loadReviews(productId: string): void {
    this.reviewState.set('loading');
    this.reviewsError.set('');
    this.service.reviews(productId).subscribe({
      next: (reviews) => {
        this.reviews.set(reviews);
        this.reviewState.set(reviews.length ? 'ready' : 'empty');
      },
      error: (error: unknown) => {
        this.reviewsError.set(mensajeAmigable(error, 'No pudimos cargar las reseñas.'));
        this.reviewState.set('error');
      },
    });
  }

  protected commentError(): string {
    const control = this.reviewForm.controls.comentario;
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Escribe un comentario para publicar.';
    if (control.hasError('maxlength')) return 'El comentario debe tener 2000 caracteres o menos.';
    return '';
  }

  protected submitReview(productId: string): void {
    this.reviewError.set('');
    this.reviewSuccess.set('');
    if (this.reviewForm.invalid) { this.reviewForm.markAllAsTouched(); return; }
    this.sendingReview.set(true);
    this.service.createReview({ productoId: productId, ...this.reviewForm.getRawValue() }).subscribe({
      next: () => {
        this.sendingReview.set(false);
        this.reviewSuccess.set('Gracias por compartir tu experiencia.');
        this.reviewForm.reset({ calificacion: 5, comentario: '' });
        this.loadReviews(productId);
      },
      error: (error: unknown) => {
        this.sendingReview.set(false);
        this.reviewError.set(mensajeAmigable(error, 'No pudimos publicar tu reseña.'));
      },
    });
  }

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }

  protected stars(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(new Date(value));
  }

  private loadProduct(id: string): void {
    this.state.set('loading');
    this.service.product(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.state.set('ready');
        this.loadTaxonomy(product);
        this.loadReviews(id);
        if (this.route.snapshot.queryParamMap.get('agregar') === '1') {
          const requestedQuantity = Number(this.route.snapshot.queryParamMap.get('cantidad'));
          this.quantity.set(Number.isInteger(requestedQuantity) && requestedQuantity > 0 && requestedQuantity <= product.keysDisponibles ? requestedQuantity : 1);
          void this.router.navigate([], { relativeTo: this.route, queryParams: { agregar: null, cantidad: null }, queryParamsHandling: 'merge', replaceUrl: true });
          this.addToCart(product);
        }
      },
      error: (error: unknown) => {
        if (error instanceof StoreApiError && error.status === 404) {
          void this.router.navigateByUrl('/no-encontrado');
          return;
        }
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos obtener la información del juego.'));
        this.state.set('error');
      },
    });
  }

  private loadTaxonomy(product: Producto): void {
    this.service.categories().subscribe({
      next: (categories: Categoria[]) => this.categoryNames.set(categories.filter((item) => product.categoriaIds.includes(item.id)).map((item) => item.nombre)),
      error: () => this.taxonomyError.set('No se pudieron cargar las categorías.'),
    });
    this.service.genres().subscribe({
      next: (genres: Genero[]) => this.genreNames.set(genres.filter((item) => product.generoIds.includes(item.id)).map((item) => item.nombre)),
      error: () => this.taxonomyError.set('No se pudieron cargar los géneros.'),
    });
  }
}

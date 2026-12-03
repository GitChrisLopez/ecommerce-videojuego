import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-base-url.token';
import { ApiClient, StoreApiError, mensajeAmigable } from './api-client.service';

describe('ApiClient', () => {
  let api: ApiClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: 'https://api.example.test' }],
    });
    api = TestBed.inject(ApiClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('unwraps the shared success envelope and sends query parameters', async () => {
    const response = firstValueFrom(api.get<{ items: string[] }>('/products', { texto: 'zelda', pagina: 2 }));
    const request = http.expectOne((req) => req.url === 'https://api.example.test/products');
    expect(request.request.params.get('texto')).toBe('zelda');
    expect(request.request.params.get('pagina')).toBe('2');
    request.flush({ success: true, data: { items: ['zelda'] } });
    await expect(response).resolves.toEqual({ items: ['zelda'] });
  });

  it('rejects responses that do not use the shared success envelope', async () => {
    const response = firstValueFrom(api.get('/products'));
    http.expectOne('https://api.example.test/products').flush({ items: [] });
    await expect(response).rejects.toMatchObject({ status: 502, code: 'INVALID_RESPONSE' });
  });

  it('preserves business conflicts and maps them to a customer message', () => {
    let received: unknown;
    api.get('/cart').subscribe({ error: (error: unknown) => { received = error; } });
    http.expectOne('https://api.example.test/cart').flush(
      { success: false, error: { code: 'STOCK_INSUFICIENTE', message: 'Stock insuficiente' } },
      { status: 409, statusText: 'Conflict' },
    );
    expect(received).toBeInstanceOf(StoreApiError);
    expect(mensajeAmigable(received)).toContain('No hay suficientes keys disponibles');
  });

  it('explains review and permission errors without exposing technical details', () => {
    expect(mensajeAmigable(new StoreApiError(409, 'COMPRA_REQUERIDA', 'Compra aprobada requerida para reseñar')))
      .toBe('Solo puedes reseñar un juego que hayas comprado.');
    expect(mensajeAmigable(new StoreApiError(403, 'FORBIDDEN', 'restricted')))
      .toBe('Tu cuenta no tiene permiso para consultar este contenido.');
  });
});

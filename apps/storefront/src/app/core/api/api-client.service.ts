import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import type { components } from './generated/api-types';
import { API_BASE_URL } from './api-base-url.token';

type SuccessEnvelope<T> = Omit<components['schemas']['ApiSuccessEnvelopeDto'], 'data'> & { data: T };

export class StoreApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'StoreApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL).replace(/\/$/, '');

  get<T>(path: string, query?: object): Observable<T> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) params = params.set(key, String(value));
    }
    return this.unwrap<T>(this.http.get<SuccessEnvelope<T>>(this.url(path), { params }));
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.unwrap<T>(this.http.post<SuccessEnvelope<T>>(this.url(path), body));
  }

  patch<T>(path: string, body: unknown): Observable<T> {
    return this.unwrap<T>(this.http.patch<SuccessEnvelope<T>>(this.url(path), body));
  }

  delete<T>(path: string): Observable<T> {
    return this.unwrap<T>(this.http.delete<SuccessEnvelope<T>>(this.url(path)));
  }

  private url(path: string): string {
    return `${this.baseUrl}/${path.replace(/^\//, '')}`;
  }

  private unwrap<T>(request: Observable<SuccessEnvelope<T>>): Observable<T> {
    return request.pipe(
      map((response: unknown) => {
        if (!isSuccessEnvelope<T>(response)) {
          throw new StoreApiError(502, 'INVALID_RESPONSE', 'El servicio respondió con un formato inesperado.');
        }
        return response.data;
      }),
      catchError((error: unknown) => throwError(() => this.toStoreError(error))),
    );
  }

  private toStoreError(error: unknown): StoreApiError {
    if (error instanceof StoreApiError) return error;
    if (!(error instanceof HttpErrorResponse)) {
      return new StoreApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con la tienda. Revisa tu conexión e inténtalo de nuevo.');
    }

    const payload = error.error as components['schemas']['ApiFailureEnvelopeDto'] | null;
    const apiError = payload?.success === false ? payload.error : undefined;
    return new StoreApiError(
      error.status,
      apiError?.code ?? (error.status === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR'),
      apiError?.message ?? (error.status === 0 ? 'No se pudo conectar con la tienda. Revisa tu conexión e inténtalo de nuevo.' : 'Ocurrió un problema. Inténtalo de nuevo.'),
      apiError?.details,
    );
  }
}

function isSuccessEnvelope<T>(value: unknown): value is SuccessEnvelope<T> {
  return typeof value === 'object' && value !== null && 'success' in value && value.success === true && 'data' in value;
}

export function mensajeAmigable(error: unknown, fallback = 'No pudimos completar la solicitud. Inténtalo de nuevo.'): string {
  if (!(error instanceof StoreApiError)) return fallback;
  const message = error.message.toLocaleLowerCase('es');
  if (error.status === 0) return error.message;
  if (error.status === 400) return 'Revisa los datos e inténtalo de nuevo.';
  if (error.status === 404) return 'No encontramos el contenido que buscas.';
  if (error.status === 401) return 'Tu sesión ya no es válida. Inicia sesión para continuar.';
  if (error.status === 403) return 'Tu cuenta no tiene permiso para consultar este contenido.';
  if (error.status === 502) return 'La tienda respondió de una forma inesperada. Inténtalo de nuevo más tarde.';
  if (error.status === 409) {
    if (/correo/.test(message) && /existe/.test(message)) return 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.';
    if (/stock|key|disponible/.test(message)) return 'No hay suficientes keys disponibles para esa cantidad. Actualiza el carrito e inténtalo de nuevo.';
    if (/compra aprobada|reseñ/.test(message)) return 'Solo puedes reseñar un juego que hayas comprado.';
    if (/inactiv/.test(message)) return 'Este juego ya no está disponible para compra.';
    if (/carrito vacío/.test(message)) return 'Agrega un juego al carrito antes de continuar.';
    if (/método de pago/.test(message)) return 'Elige un método de pago activo para continuar.';
    if (/pago rechaz/.test(message)) return 'El pago no pudo aprobarse. Revisa el método e inténtalo de nuevo.';
    return 'No pudimos completar la operación por una regla de la tienda. Revisa los datos e inténtalo de nuevo.';
  }
  return error.message || fallback;
}

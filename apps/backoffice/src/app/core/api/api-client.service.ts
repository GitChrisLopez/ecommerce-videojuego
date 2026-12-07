import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-base-url.token';
import type { ApiFailure, ApiSuccess } from './models';

export class ServiceError extends Error {
  constructor(public readonly status: number, message: string, public readonly code = 'ERROR') { super(message); }
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  async get<T>(path: string, query?: Record<string, string | number | undefined>): Promise<T> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query ?? {})) if (value !== undefined && value !== '') params = params.set(key, String(value));
    return this.read(this.http.get<ApiSuccess<T>>(`${this.baseUrl}${path}`, { params }));
  }

  async post<T>(path: string, body: unknown): Promise<T> { return this.read(this.http.post<ApiSuccess<T>>(`${this.baseUrl}${path}`, body)); }
  async patch<T>(path: string, body: unknown): Promise<T> { return this.read(this.http.patch<ApiSuccess<T>>(`${this.baseUrl}${path}`, body)); }
  async delete<T>(path: string): Promise<T> { return this.read(this.http.delete<ApiSuccess<T>>(`${this.baseUrl}${path}`)); }

  async upload<T>(path: string, file: File): Promise<T> {
    const body = new FormData();
    body.set('file', file);
    return this.read(this.http.post<ApiSuccess<T>>(`${this.baseUrl}${path}`, body));
  }

  private async read<T>(request: import('rxjs').Observable<ApiSuccess<T>>): Promise<T> {
    try {
      const envelope = await firstValueFrom(request);
      if (!envelope || envelope.success !== true || !('data' in envelope)) throw new ServiceError(502, 'La tienda respondió con un formato inesperado.', 'RESPUESTA_INVALIDA');
      return envelope.data;
    } catch (error) {
      if (error instanceof ServiceError) throw error;
      if (error instanceof HttpErrorResponse) {
        const failure = error.error as ApiFailure | undefined;
        throw new ServiceError(error.status, failure?.error?.message || this.messageForStatus(error.status), failure?.error?.code ?? 'ERROR');
      }
      throw new ServiceError(0, 'No se pudo conectar con el servicio. Revisa la conexión e inténtalo de nuevo.', 'SIN_CONEXION');
    }
  }

  private messageForStatus(status: number): string {
    if (status === 0) return 'No se pudo conectar con el servicio. Revisa la conexión e inténtalo de nuevo.';
    if (status === 401) return 'La sesión terminó. Inicia sesión otra vez.';
    if (status === 403) return 'Tu cuenta no tiene permiso para esta operación.';
    if (status === 404) return 'No encontramos el registro solicitado.';
    if (status === 409) return 'La operación no se puede completar por una regla del negocio.';
    if (status >= 500) return 'El servicio tuvo un problema. Inténtalo de nuevo en unos minutos.';
    return 'No se pudo completar la solicitud. Revisa los datos e inténtalo de nuevo.';
  }
}

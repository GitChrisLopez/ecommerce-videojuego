import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { Credencial, InicioSesion, RegistroCliente } from '../../core/api/api-models';
import { ApiClient } from '../../core/api/api-client.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiClient);

  login(request: InicioSesion): Observable<Credencial> {
    return this.api.post<Credencial>('/auth/login', request);
  }

  register(request: RegistroCliente): Observable<Credencial> {
    return this.api.post<Credencial>('/auth/register', request);
  }
}

import { inject, Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { ApiCredential } from '../../core/api/models';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly api = inject(ApiClient);
  login(email: string, password: string): Promise<ApiCredential> { return this.api.post('/auth/login', { correo: email, password }); }
}

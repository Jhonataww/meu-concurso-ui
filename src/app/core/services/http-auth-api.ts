import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthSession, Credentials } from '../models/auth.model';
import { AuthApi } from './auth-api';

export const AUTH_URL = `${environment.apiUrl}/auth`;

export const PUBLIC_AUTH_PATHS = [
  `${AUTH_URL}/login`,
  `${AUTH_URL}/refresh`,
  `${AUTH_URL}/logout`,
  `${AUTH_URL}/esqueci-senha`,
  `${AUTH_URL}/redefinir-senha`,
];

@Injectable()
export class HttpAuthApi extends AuthApi {
  private readonly http = inject(HttpClient);

  login(credentials: Credentials): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${AUTH_URL}/login`, credentials);
  }

  refresh(refreshToken: string): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${AUTH_URL}/refresh`, { refreshToken });
  }

  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/logout`, { refreshToken });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/trocar-senha`, {
      senhaAtual: currentPassword,
      novaSenha: newPassword,
    });
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/esqueci-senha`, { email });
  }

  validateResetToken(token: string): Observable<boolean> {
    return this.http
      .post<{ valido: boolean }>(`${AUTH_URL}/redefinir-senha/validar`, { token })
      .pipe(map((response) => response.valido));
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/redefinir-senha`, { token, novaSenha: newPassword });
  }
}

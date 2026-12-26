import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthSession, Credentials } from '../models/auth.model';
import { AuthApi } from './auth-api';

export const AUTH_URL = `${environment.apiUrl}/auth`;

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
}

import { Injectable } from '@angular/core';
import { Observable, defer, of, throwError } from 'rxjs';
import { AuthSession, AuthUser, Credentials } from '../models/auth.model';
import { AuthApi } from './auth-api';

const ACCESS_TOKEN_LIFETIME = 15 * 60 * 1000;
const REFRESH_PREFIX = 'mock-refresh.';

const ADMIN: AuthUser = {
  id: '1',
  name: 'Administrador',
  username: 'admin',
  email: 'admin@meuconcurso.local',
  perfis: ['ADMIN'],
};

@Injectable()
export class MockAuthApi extends AuthApi {
  login({ username, password }: Credentials): Observable<AuthSession> {
    return defer(() =>
      username === 'admin' && password === 'admin'
        ? of(this.createSession())
        : throwError(() => ({ status: 401 })),
    );
  }

  refresh(refreshToken: string): Observable<AuthSession> {
    return defer(() =>
      refreshToken.startsWith(REFRESH_PREFIX)
        ? of(this.createSession())
        : throwError(() => ({ status: 401 })),
    );
  }

  logout(): Observable<void> {
    return of(undefined);
  }

  changePassword(): Observable<void> {
    return of(undefined);
  }

  forgotPassword(): Observable<void> {
    return of(undefined);
  }

  validateResetToken(token: string): Observable<boolean> {
    return of(token === 'valido');
  }

  resetPassword(): Observable<void> {
    return of(undefined);
  }

  private createSession(): AuthSession {
    const expiresAt = Date.now() + ACCESS_TOKEN_LIFETIME;
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: ADMIN.id, exp: Math.floor(expiresAt / 1000) }));

    return {
      accessToken: `${header}.${payload}.mock`,
      refreshToken: `${REFRESH_PREFIX}${crypto.getRandomValues(new Uint32Array(4)).join('-')}`,
      expiresAt,
      user: ADMIN,
    };
  }
}

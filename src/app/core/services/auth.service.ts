import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { AuthSession, Credentials } from '../models/auth.model';
import { AuthApi } from './auth-api';
import { TokenStorage } from './token-storage';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApi);
  private readonly storage = inject(TokenStorage);
  private readonly session = signal<AuthSession | null>(this.storage.read());
  private pendingRefresh?: Observable<AuthSession>;

  readonly user = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);

  get accessToken(): string | null {
    return this.session()?.accessToken ?? null;
  }

  login(credentials: Credentials): Observable<void> {
    return this.api.login(credentials).pipe(
      tap((session) => this.save(session)),
      map(() => undefined),
    );
  }

  ensureSession(): Observable<boolean> {
    const session = this.storage.read();
    this.session.set(session);

    if (!session) {
      return of(false);
    }

    if (session.expiresAt > Date.now()) {
      return of(true);
    }

    return this.refresh().pipe(
      map(() => true),
      catchError(() => {
        this.clear();
        return of(false);
      }),
    );
  }

  refresh(): Observable<AuthSession> {
    const refreshToken = this.session()?.refreshToken;

    if (!refreshToken) {
      return throwError(() => new Error('Sessão inexistente'));
    }

    this.pendingRefresh ??= this.api.refresh(refreshToken).pipe(
      tap((session) => {
        if (this.session()?.refreshToken === refreshToken) {
          this.save(session);
        }
      }),
      finalize(() => (this.pendingRefresh = undefined)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    return this.pendingRefresh;
  }

  logout(): void {
    const refreshToken = this.session()?.refreshToken;
    this.clear();

    if (refreshToken) {
      this.api
        .logout(refreshToken)
        .pipe(catchError(() => of(undefined)))
        .subscribe();
    }
  }

  private save(session: AuthSession): void {
    this.storage.write(session);
    this.session.set(session);
  }

  private clear(): void {
    this.storage.clear();
    this.session.set(null);
  }
}

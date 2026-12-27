import { Injectable } from '@angular/core';
import { AuthSession } from '../models/auth.model';

const STORAGE_KEY = 'meu-concurso.session';

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  read(): AuthSession | null {
    try {
      const session = JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? 'null');
      return session?.accessToken && session.refreshToken && Array.isArray(session.user?.perfis)
        ? session
        : null;
    } catch {
      return null;
    }
  }

  write(session: AuthSession): void {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  clear(): void {
    globalThis.localStorage?.removeItem(STORAGE_KEY);
  }
}

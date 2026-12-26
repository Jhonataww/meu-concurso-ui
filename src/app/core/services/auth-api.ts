import { Observable } from 'rxjs';
import { AuthSession, Credentials } from '../models/auth.model';

export abstract class AuthApi {
  abstract login(credentials: Credentials): Observable<AuthSession>;
  abstract refresh(refreshToken: string): Observable<AuthSession>;
  abstract logout(refreshToken: string): Observable<void>;
}

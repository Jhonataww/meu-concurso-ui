import { Observable } from 'rxjs';
import { AuthSession, Credentials } from '../models/auth.model';

export abstract class AuthApi {
  abstract login(credentials: Credentials): Observable<AuthSession>;
  abstract refresh(refreshToken: string): Observable<AuthSession>;
  abstract logout(refreshToken: string): Observable<void>;
  abstract changePassword(currentPassword: string, newPassword: string): Observable<void>;
  abstract forgotPassword(email: string): Observable<void>;
  abstract validateResetToken(token: string): Observable<boolean>;
  abstract resetPassword(token: string, newPassword: string): Observable<void>;
}

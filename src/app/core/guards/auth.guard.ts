import { inject } from '@angular/core';
import { CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

const requireSession = (state: RouterStateSnapshot) => {
  const router = inject(Router);

  return inject(AuthService)
    .ensureSession()
    .pipe(
      map(
        (valid) =>
          valid || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
      ),
    );
};

export const authGuard: CanActivateFn = (_route, state) => requireSession(state);

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);

  return inject(AuthService)
    .ensureSession()
    .pipe(map((valid) => !valid || router.createUrlTree(['/'])));
};

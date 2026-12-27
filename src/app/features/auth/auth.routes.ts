import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    title: 'Entrar | MEU Concurso',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
];

export const FORGOT_ROUTES: Routes = [
  {
    path: '',
    title: 'Esqueci minha senha | MEU Concurso',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
];

export const RESET_ROUTES: Routes = [
  {
    path: '',
    title: 'Redefinir senha | MEU Concurso',
    loadComponent: () =>
      import('./pages/reset-password/reset-password').then((m) => m.ResetPassword),
  },
];

import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    title: 'Entrar | MEU Concurso',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
];

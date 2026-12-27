import { Routes } from '@angular/router';

export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    title: 'Perfil | MEU Concurso',
    loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile),
  },
];

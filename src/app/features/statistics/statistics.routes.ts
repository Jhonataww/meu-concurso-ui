import { Routes } from '@angular/router';

export const STATISTICS_ROUTES: Routes = [
  {
    path: '',
    title: 'Estatísticas | MEU Concurso',
    loadComponent: () => import('./pages/history/history').then((m) => m.History),
  },
];

import { Routes } from '@angular/router';

export const CORRECTIONS_ROUTES: Routes = [
  {
    path: '',
    title: 'Correções | MEU Concurso',
    loadComponent: () =>
      import('./pages/correction-list/correction-list').then((m) => m.CorrectionList),
  },
  {
    path: ':id',
    title: 'Correção | MEU Concurso',
    loadComponent: () =>
      import('./pages/correction-detail/correction-detail').then((m) => m.CorrectionDetail),
  },
];

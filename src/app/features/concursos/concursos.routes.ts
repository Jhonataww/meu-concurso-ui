import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/auth.guard';

export const CONCURSOS_ROUTES: Routes = [
  {
    path: '',
    title: 'Provas | MEU Concurso',
    loadComponent: () => import('./pages/concurso-list/concurso-list').then((m) => m.ConcursoList),
  },
  {
    path: 'novo',
    title: 'Nova prova | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/concurso-form/concurso-form').then((m) => m.ConcursoForm),
  },
  {
    path: ':id/editar',
    title: 'Editar prova | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/concurso-form/concurso-form').then((m) => m.ConcursoForm),
  },
  {
    path: ':id',
    title: 'Prova | MEU Concurso',
    loadComponent: () =>
      import('./pages/concurso-detail/concurso-detail').then((m) => m.ConcursoDetail),
  },
];

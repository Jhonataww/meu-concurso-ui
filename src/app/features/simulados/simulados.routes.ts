import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/auth.guard';

export const SIMULADOS_ROUTES: Routes = [
  {
    path: '',
    title: 'Simulados | MEU Concurso',
    loadComponent: () => import('./pages/simulado-list/simulado-list').then((m) => m.SimuladoList),
  },
  {
    path: 'novo',
    title: 'Novo simulado | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/simulado-form/simulado-form').then((m) => m.SimuladoForm),
  },
  {
    path: ':id/editar',
    title: 'Editar simulado | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/simulado-form/simulado-form').then((m) => m.SimuladoForm),
  },
  {
    path: ':id',
    title: 'Simulado | MEU Concurso',
    loadComponent: () =>
      import('./pages/simulado-detail/simulado-detail').then((m) => m.SimuladoDetail),
  },
];

export const ATTEMPT_ROUTES: Routes = [
  {
    path: ':id',
    title: 'Tentativa | MEU Concurso',
    data: { hideNavigation: true },
    loadComponent: () => import('./pages/attempt/attempt').then((m) => m.Attempt),
  },
];

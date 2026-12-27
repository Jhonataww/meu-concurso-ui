import { Routes } from '@angular/router';
import { roleMatch } from '../../core/guards/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    title: 'MEU Concurso',
    canMatch: [roleMatch('ADMIN', 'PROFESSOR')],
    loadComponent: () =>
      import('./pages/staff-dashboard/staff-dashboard').then((m) => m.StaffDashboard),
  },
  {
    path: '',
    title: 'MEU Concurso',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
  },
];

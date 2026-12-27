import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { COMING_SOON_ROUTES } from './features/coming-soon/coming-soon.routes';

const authLayout = () => import('./layout/auth-layout/auth-layout').then((m) => m.AuthLayout);

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: authLayout,
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'esqueci-senha',
    canActivate: [guestGuard],
    loadComponent: authLayout,
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.FORGOT_ROUTES),
  },
  {
    path: 'redefinir-senha',
    canActivate: [guestGuard],
    loadComponent: authLayout,
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.RESET_ROUTES),
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: 'questoes',
        loadChildren: () =>
          import('./features/questions/questions.routes').then((m) => m.QUESTIONS_ROUTES),
      },
      {
        path: 'provas',
        loadChildren: () =>
          import('./features/concursos/concursos.routes').then((m) => m.CONCURSOS_ROUTES),
      },
      {
        path: 'simulados',
        loadChildren: () =>
          import('./features/simulados/simulados.routes').then((m) => m.SIMULADOS_ROUTES),
      },
      {
        path: 'tentativas',
        loadChildren: () =>
          import('./features/simulados/simulados.routes').then((m) => m.ATTEMPT_ROUTES),
      },
      {
        path: 'correcoes',
        canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
        loadChildren: () =>
          import('./features/corrections/corrections.routes').then((m) => m.CORRECTIONS_ROUTES),
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard('ADMIN')],
        loadChildren: () => import('./features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'perfil',
        loadChildren: () =>
          import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
      },
      {
        path: 'estatisticas',
        loadChildren: () =>
          import('./features/statistics/statistics.routes').then((m) => m.STATISTICS_ROUTES),
      },
      ...COMING_SOON_ROUTES,
      {
        path: '',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

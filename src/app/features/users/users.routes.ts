import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Usuários | MEU Concurso',
    loadComponent: () => import('./pages/user-list/user-list').then((m) => m.UserList),
  },
  {
    path: 'novo',
    title: 'Novo usuário | MEU Concurso',
    loadComponent: () => import('./pages/user-form/user-form').then((m) => m.UserForm),
  },
];

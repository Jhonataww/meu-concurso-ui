import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/auth.guard';

export const QUESTIONS_ROUTES: Routes = [
  {
    path: '',
    title: 'Questões | MEU Concurso',
    data: { hideNavigation: true },
    loadComponent: () => import('./pages/questions/questions').then((m) => m.Questions),
  },
  {
    path: 'resultados',
    title: 'Resultados | MEU Concurso',
    loadComponent: () =>
      import('./pages/question-results/question-results').then((m) => m.QuestionResults),
  },
  {
    path: 'nova',
    title: 'Nova questão | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/question-form/question-form').then((m) => m.QuestionForm),
  },
  {
    path: ':id/editar',
    title: 'Editar questão | MEU Concurso',
    canActivate: [roleGuard('ADMIN', 'PROFESSOR')],
    loadComponent: () => import('./pages/question-form/question-form').then((m) => m.QuestionForm),
  },
  {
    path: ':id',
    title: 'Questão | MEU Concurso',
    loadComponent: () =>
      import('./pages/question-detail/question-detail').then((m) => m.QuestionDetail),
  },
];

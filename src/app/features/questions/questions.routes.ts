import { Routes } from '@angular/router';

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
    path: ':id',
    title: 'Questão | MEU Concurso',
    loadComponent: () =>
      import('./pages/question-detail/question-detail').then((m) => m.QuestionDetail),
  },
];

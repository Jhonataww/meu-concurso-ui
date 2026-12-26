import { Route, Routes } from '@angular/router';

const comingSoon = (path: string, heading: string, message?: string): Route => ({
  path,
  title: `${heading} | MEU Concurso`,
  data: { heading, message },
  loadComponent: () => import('./pages/coming-soon/coming-soon').then((m) => m.ComingSoon),
});

export const COMING_SOON_ROUTES: Routes = [
  comingSoon('material-extra', 'Material Extra'),
  comingSoon('turmas', 'Turmas'),
  comingSoon('provas', 'Provas'),
  comingSoon('plano', 'Plano'),
  comingSoon('notificacoes', 'Notificações', 'Nenhuma notificação por enquanto.'),
];

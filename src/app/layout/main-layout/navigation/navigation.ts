import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon, IconName } from '../../../shared/components/icon/icon';

interface NavigationItem {
  label: string;
  link: string;
  icon: IconName;
  highlighted?: boolean;
}

@Component({
  selector: 'app-navigation',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './navigation.html',
  styleUrl: './navigation.scss',
  host: { '[class.side]': 'side()' },
})
export class Navigation {
  readonly side = input(false);
  protected readonly items: NavigationItem[] = [
    { label: 'Questões', link: '/questoes', icon: 'questions' },
    { label: 'Estatísticas', link: '/estatisticas', icon: 'chart' },
    { label: 'Home', link: '/', icon: 'home', highlighted: true },
    { label: 'Material Extra', link: '/material-extra', icon: 'book' },
    { label: 'Turmas', link: '/turmas', icon: 'users' },
  ];
}

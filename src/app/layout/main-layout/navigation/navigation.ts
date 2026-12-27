import { Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { Perfil } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';
import { Icon, IconName } from '../../../shared/components/icon/icon';

interface NavigationItem {
  label: string;
  link: string;
  icon: IconName;
  highlighted?: boolean;
  perfis?: Perfil[];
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
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly main: NavigationItem[] = [
    { label: 'Questões', link: '/questoes', icon: 'questions' },
    { label: 'Estatísticas', link: '/estatisticas', icon: 'chart' },
    { label: 'Home', link: '/', icon: 'home', highlighted: true },
    { label: 'Material Extra', link: '/material-extra', icon: 'book' },
    { label: 'Turmas', link: '/turmas', icon: 'users' },
  ];

  private readonly extra: NavigationItem[] = [
    { label: 'Simulados', link: '/simulados', icon: 'exam' },
    { label: 'Provas', link: '/provas', icon: 'folder' },
    { label: 'Correções', link: '/correcoes', icon: 'edit', perfis: ['ADMIN', 'PROFESSOR'] },
    { label: 'Usuários', link: '/usuarios', icon: 'user', perfis: ['ADMIN'] },
    { label: 'Perfil', link: '/perfil', icon: 'shield' },
  ];

  protected readonly items = computed(() => {
    if (!this.side()) {
      return this.main;
    }

    const allowed = this.extra.filter((item) => !item.perfis || this.auth.hasAnyRole(item.perfis));
    return [...this.main.slice(0, 3), ...allowed, ...this.main.slice(3)];
  });

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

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

  private readonly catalog: NavigationItem[] = [
    { label: 'Home', link: '/', icon: 'home', highlighted: true },
    { label: 'Questões', link: '/questoes', icon: 'questions' },
    { label: 'Simulados', link: '/simulados', icon: 'exam' },
    { label: 'Provas', link: '/provas', icon: 'folder' },
    { label: 'Correções', link: '/correcoes', icon: 'edit', perfis: ['ADMIN', 'PROFESSOR'] },
    { label: 'Usuários', link: '/usuarios', icon: 'user', perfis: ['ADMIN'] },
    { label: 'Estatísticas', link: '/estatisticas', icon: 'chart' },
    { label: 'Material Extra', link: '/material-extra', icon: 'book' },
    { label: 'Turmas', link: '/turmas', icon: 'users' },
    { label: 'Perfil', link: '/perfil', icon: 'shield' },
  ];

  private readonly bottomByProfile: Record<Perfil, string[]> = {
    ALUNO: ['/questoes', '/simulados', '/', '/estatisticas', '/perfil'],
    PROFESSOR: ['/questoes', '/simulados', '/', '/correcoes', '/provas'],
    ADMIN: ['/questoes', '/simulados', '/', '/correcoes', '/usuarios'],
  };

  private readonly profile = computed<Perfil>(() => {
    const perfis = this.auth.perfis();
    return perfis.includes('ADMIN')
      ? 'ADMIN'
      : perfis.includes('PROFESSOR')
        ? 'PROFESSOR'
        : 'ALUNO';
  });

  protected readonly items = computed(() => {
    const allowed = this.catalog.filter(
      (item) => !item.perfis || this.auth.hasAnyRole(item.perfis),
    );

    if (this.side()) {
      return allowed;
    }

    const links = this.bottomByProfile[this.profile()];
    return links.map((link) => allowed.find((item) => item.link === link)!);
  });

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

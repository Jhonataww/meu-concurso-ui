import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-dashboard-header',
  imports: [Icon, RouterLink],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.scss',
})
export class DashboardHeader {
  readonly subtitle = input('Como vai você?');

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly menuOpen = signal(false);
  protected readonly name = computed(() => this.auth.user()?.name ?? '');
  protected readonly initials = computed(() => {
    const words = this.name().split(' ').filter(Boolean);
    return `${words[0]?.[0] ?? ''}${words.at(-1)?.[0] ?? ''}`;
  });

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

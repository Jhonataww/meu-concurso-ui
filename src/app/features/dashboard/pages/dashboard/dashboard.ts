import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DashboardCard } from '../../components/dashboard-card/dashboard-card';
import { Icon } from '../../../../shared/components/icon/icon';
import { PromotionalBanner } from '../../components/promotional-banner/promotional-banner';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { Statistics } from '../../components/statistics/statistics';
import { AuthService } from '../../../../core/services/auth.service';
import { DashboardStats } from '../../services/dashboard-stats';
import { Grid } from '../../../../shared/components/grid/grid';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-dashboard',
  imports: [Page, Grid, RouterLink, DashboardCard, Icon, PromotionalBanner, SearchBar, Statistics],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  providers: [DashboardStats],
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly statistics = inject(DashboardStats).lastSevenDays;
  protected readonly staff = this.auth.isStaff;
  protected readonly admin = this.auth.isAdmin;
  protected readonly query = signal('');
  protected readonly menuOpen = signal(false);
  protected readonly name = computed(() => this.auth.user()?.name ?? '');
  protected readonly initials = computed(() => {
    const words = this.name().split(' ').filter(Boolean);
    return `${words[0]?.[0] ?? ''}${words.at(-1)?.[0] ?? ''}`;
  });

  protected search(query: string): void {
    this.router.navigate(['/questoes/resultados'], { queryParams: query ? { q: query } : {} });
  }

  protected openFilters(): void {
    this.router.navigate(['/questoes'], { queryParams: this.query() ? { q: this.query() } : {} });
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

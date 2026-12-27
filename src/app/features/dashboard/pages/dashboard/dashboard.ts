import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DashboardCard } from '../../components/dashboard-card/dashboard-card';
import { DashboardHeader } from '../../components/dashboard-header/dashboard-header';
import { PromotionalBanner } from '../../components/promotional-banner/promotional-banner';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { Statistics } from '../../components/statistics/statistics';
import { DashboardStats } from '../../services/dashboard-stats';
import { Grid } from '../../../../shared/components/grid/grid';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-dashboard',
  imports: [Page, Grid, DashboardCard, DashboardHeader, PromotionalBanner, SearchBar, Statistics],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  providers: [DashboardStats],
})
export class Dashboard {
  private readonly router = inject(Router);

  protected readonly statistics = inject(DashboardStats).lastSevenDays;
  protected readonly query = signal('');

  protected search(query: string): void {
    this.router.navigate(['/questoes/resultados'], { queryParams: query ? { q: query } : {} });
  }

  protected openFilters(): void {
    this.router.navigate(['/questoes'], { queryParams: this.query() ? { q: this.query() } : {} });
  }
}

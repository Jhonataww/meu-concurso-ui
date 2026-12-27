import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Page } from '../../../../shared/components/page/page';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { DashboardCard } from '../../components/dashboard-card/dashboard-card';
import { DashboardHeader } from '../../components/dashboard-header/dashboard-header';
import { Statistics } from '../../components/statistics/statistics';
import { StaffOverview } from '../../services/staff-overview';

@Component({
  selector: 'app-staff-dashboard',
  imports: [DashboardCard, DashboardHeader, Page, SearchBar, Statistics],
  templateUrl: './staff-dashboard.html',
  styleUrl: './staff-dashboard.scss',
  providers: [StaffOverview],
})
export class StaffDashboard {
  private readonly router = inject(Router);

  protected readonly overview = inject(StaffOverview);
  protected readonly admin = inject(AuthService).isAdmin;
  protected readonly query = signal('');

  protected search(query: string): void {
    this.router.navigate(['/questoes/resultados'], { queryParams: query ? { q: query } : {} });
  }
}

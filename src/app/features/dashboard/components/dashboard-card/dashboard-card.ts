import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-dashboard-card',
  imports: [RouterLink, Icon],
  templateUrl: './dashboard-card.html',
  styleUrl: './dashboard-card.scss',
})
export class DashboardCard {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly link = input.required<string>();
  readonly color = input('var(--primary)');
  readonly count = input<number | null>(null);
  readonly params = input<Record<string, string>>({});
}

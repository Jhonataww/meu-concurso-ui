import { Component, input, signal } from '@angular/core';
import { Statistic } from '../../models/statistics.model';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-statistics',
  imports: [Icon],
  templateUrl: './statistics.html',
  styleUrl: './statistics.scss',
})
export class Statistics {
  readonly items = input.required<Statistic[]>();
  readonly heading = input('Estatísticas');
  readonly period = input('(últimos 7 dias)');
  readonly help = input('Resumo do seu desempenho nas questões respondidas nos últimos 7 dias.');
  protected readonly helpOpen = signal(false);

  protected toggleHelp(): void {
    this.helpOpen.update((open) => !open);
  }
}

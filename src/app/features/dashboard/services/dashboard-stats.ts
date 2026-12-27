import { Injectable, computed, inject } from '@angular/core';
import { AttemptApi } from '../../../core/api/attempt.api';
import { remote } from '../../../core/http/remote';
import { emptyPage } from '../../../core/models/api.model';
import { TentativaResumo } from '../../../core/models/simulado.model';
import { AuthService } from '../../../core/services/auth.service';
import { Statistic } from '../models/statistics.model';

const WEEK = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class DashboardStats {
  private readonly api = inject(AttemptApi);
  private readonly auth = inject(AuthService);

  private readonly attempts = remote(
    () => this.auth.user()?.id,
    () => this.api.list(undefined, { size: 200, sort: 'inicio,desc' }),
    emptyPage<TentativaResumo>(),
  );

  private readonly pending = remote(
    () => (this.auth.isStaff() ? this.auth.user()?.id : undefined),
    () => this.api.pending({ size: 1 }),
    emptyPage<TentativaResumo>(),
  );

  readonly lastSevenDays = computed<Statistic[]>(() => {
    const since = Date.now() - WEEK;
    const recent = this.attempts
      .data()
      .conteudo.filter((attempt) => new Date(attempt.inicio).getTime() >= since);
    const correct = recent.reduce((sum, attempt) => sum + attempt.acertos, 0);
    const wrong = recent.reduce((sum, attempt) => sum + attempt.erros, 0);
    const answered = correct + wrong;
    const rate = answered ? Math.round((correct / answered) * 100) : 0;

    const items: Statistic[] = [
      {
        id: 'correct',
        label: 'Questões certas',
        value: String(correct),
        icon: 'check',
        tone: 'success',
      },
      {
        id: 'wrong',
        label: 'Questões erradas',
        value: String(wrong),
        icon: 'close',
        tone: 'error',
      },
      { id: 'rate', label: 'Aproveitamento', value: `${rate}%` },
      { id: 'attempts', label: 'Simulados feitos', value: String(recent.length) },
    ];

    if (this.auth.isStaff()) {
      items.push({
        id: 'pending',
        label: 'Correções pendentes',
        value: String(this.pending.data().totalElementos),
        fullWidth: true,
      });
    }

    return items;
  });
}

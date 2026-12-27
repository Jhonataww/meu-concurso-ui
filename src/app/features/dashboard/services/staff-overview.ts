import { Injectable, computed, inject } from '@angular/core';
import { AttemptApi } from '../../../core/api/attempt.api';
import { QuestionApi } from '../../../core/api/question.api';
import { SimuladoApi } from '../../../core/api/simulado.api';
import { remote } from '../../../core/http/remote';
import { emptyPage } from '../../../core/models/api.model';
import { Statistic } from '../models/statistics.model';

@Injectable()
export class StaffOverview {
  private readonly questions = inject(QuestionApi);
  private readonly simulados = inject(SimuladoApi);
  private readonly attempts = inject(AttemptApi);

  readonly draftQuestions = remote(
    () => true,
    () => this.questions.list({ status: 'RASCUNHO' }, { size: 1 }),
    emptyPage(),
  );
  readonly publishedQuestions = remote(
    () => true,
    () => this.questions.list({ status: 'PUBLICADA' }, { size: 1 }),
    emptyPage(),
  );
  readonly draftSimulados = remote(
    () => true,
    () => this.simulados.list({ status: 'RASCUNHO' }, { size: 1 }),
    emptyPage(),
  );
  readonly publishedSimulados = remote(
    () => true,
    () => this.simulados.list({ status: 'PUBLICADO' }, { size: 1 }),
    emptyPage(),
  );
  readonly pendingCorrections = remote(
    () => true,
    () => this.attempts.pending({ size: 1 }),
    emptyPage(),
  );

  readonly totals = computed(() => ({
    draftQuestions: this.draftQuestions.data().totalElementos,
    draftSimulados: this.draftSimulados.data().totalElementos,
    pending: this.pendingCorrections.data().totalElementos,
  }));

  readonly summary = computed<Statistic[]>(() => [
    {
      id: 'pq',
      label: 'Questões publicadas',
      value: String(this.publishedQuestions.data().totalElementos),
      icon: 'check',
      tone: 'success',
    },
    { id: 'dq', label: 'Questões em rascunho', value: String(this.totals().draftQuestions) },
    {
      id: 'ps',
      label: 'Simulados publicados',
      value: String(this.publishedSimulados.data().totalElementos),
    },
    { id: 'ds', label: 'Simulados em rascunho', value: String(this.totals().draftSimulados) },
    {
      id: 'pc',
      label: 'Correções pendentes',
      value: String(this.totals().pending),
      fullWidth: true,
    },
  ]);
}

import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { QuestionApi } from '../../../../core/api/question.api';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import { QuestaoEstatistica } from '../../../../core/models/question.model';
import { TentativaResumo } from '../../../../core/models/simulado.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { DateInput } from '../../../../shared/components/date-input/date-input';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

@Component({
  selector: 'app-results',
  imports: [
    Alert,
    DataTable,
    DateInput,
    DatePipe,
    FormsModule,
    Header,
    Page,
    Pagination,
    RouterLink,
    StatusBadge,
    TableCell,
  ],
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class Results {
  private readonly attemptApi = inject(AttemptApi);
  private readonly questionApi = inject(QuestionApi);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly tab = signal<'attempts' | 'questions'>('attempts');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly page = signal(0);

  protected readonly attempts = remote(
    () => true,
    () => this.attemptApi.list(undefined, { size: 200, sort: 'inicio,desc' }),
    emptyPage<TentativaResumo>(),
  );

  protected readonly filtered = computed(() =>
    this.attempts.data().conteudo.filter((attempt) => {
      const day = attempt.inicio.slice(0, 10);
      return (!this.from() || day >= this.from()) && (!this.to() || day <= this.to());
    }),
  );

  protected readonly questionStats = remote(
    () => (this.staff() && this.tab() === 'questions' ? this.page() : undefined),
    (page) => this.questionApi.estatisticas('', { page, size: 10, sort: 'idQuestao' }),
    emptyPage<QuestaoEstatistica>(),
  );

  protected readonly attemptColumns: TableColumn<TentativaResumo>[] = [
    { key: 'inicio', header: 'Data' },
    { key: 'nomeSimulado', header: 'Simulado' },
    { key: 'status', header: 'Situação' },
    { key: 'percentual', header: 'Aproveitamento', align: 'right' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly questionColumns: TableColumn<QuestaoEstatistica>[] = [
    { key: 'idQuestao', header: 'Questão' },
    { key: 'qtRespostas', header: 'Respostas', align: 'right' },
    { key: 'qtAcertos', header: 'Acertos', align: 'right' },
    { key: 'qtErros', header: 'Erros', align: 'right' },
    { key: 'pcAcerto', header: '% acerto', align: 'right' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly trackAttempt = (attempt: TentativaResumo) => attempt.id;
  protected readonly trackQuestion = (stat: QuestaoEstatistica) => stat.idQuestao;
}

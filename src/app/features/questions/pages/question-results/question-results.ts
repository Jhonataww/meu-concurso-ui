import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { remote } from '../../../../core/http/remote';
import { DIFICULDADE_LABEL, QuestaoResumo } from '../../../../core/models/question.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';
import { filtersFromQuery } from '../../models/question-filters.model';
import { QuestionBank } from '../../services/question-bank.service';
import { filterQuestions } from '../../services/question-filter';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-question-results',
  imports: [Alert, DataTable, Header, Icon, Page, Pagination, RouterLink, StatusBadge, TableCell],
  templateUrl: './question-results.html',
  styleUrl: './question-results.scss',
})
export class QuestionResults {
  readonly q = input<string>();
  readonly disciplinas = input<string | string[]>();
  readonly assuntos = input<string | string[]>();
  readonly dificuldades = input<string | string[]>();
  readonly concursos = input<string | string[]>();
  readonly situacoes = input<string | string[]>();

  private readonly bank = inject(QuestionBank);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly questions = remote(
    () => true,
    () => this.bank.all(),
    [],
  );
  protected readonly page = signal(0);
  protected readonly difficultyLabel: Record<string, string> = DIFICULDADE_LABEL;

  private readonly filtered = computed(() =>
    filterQuestions(
      this.questions.data(),
      filtersFromQuery({
        q: this.q(),
        disciplinas: this.disciplinas(),
        assuntos: this.assuntos(),
        dificuldades: this.dificuldades(),
        concursos: this.concursos(),
        situacoes: this.situacoes(),
      }),
    ),
  );

  protected readonly total = computed(() => this.filtered().length);
  protected readonly totalPages = computed(() => Math.ceil(this.total() / PAGE_SIZE));
  protected readonly rows = computed(() =>
    this.filtered().slice(this.page() * PAGE_SIZE, (this.page() + 1) * PAGE_SIZE),
  );

  protected readonly columns = computed<TableColumn<QuestaoResumo>[]>(() => [
    { key: 'statement', header: 'Questão' },
    ...(this.staff() ? [{ key: 'status', header: 'Situação' }] : []),
    { key: 'action', header: 'Ação', align: 'right' as const, width: '1%' },
  ]);

  protected readonly trackById = (question: QuestaoResumo) => question.id;

  constructor() {
    effect(() => {
      this.filtered();
      untracked(() => this.page.set(0));
    });
  }

  protected excerpt(text: string): string {
    return text.length > 180 ? `${text.slice(0, 180)}…` : text;
  }
}

import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { QuestionApi } from '../../../../core/api/question.api';
import { SimuladoApi } from '../../../../core/api/simulado.api';
import { messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import {
  Simulado,
  SimuladoQuestao,
  TIPO_SELECAO_LABEL,
  TIPO_SIMULADO_LABEL,
  TentativaResumo,
} from '../../../../core/models/simulado.model';
import { QuestaoResumo } from '../../../../core/models/question.model';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

@Component({
  selector: 'app-simulado-detail',
  imports: [
    Alert,
    DataTable,
    DatePipe,
    Header,
    Page,
    RouterLink,
    SearchBar,
    StatusBadge,
    TableCell,
  ],
  templateUrl: './simulado-detail.html',
  styleUrl: './simulado-detail.scss',
})
export class SimuladoDetail {
  readonly id = input.required<string>();

  private readonly api = inject(SimuladoApi);
  private readonly attemptApi = inject(AttemptApi);
  private readonly questionApi = inject(QuestionApi);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly typeLabel: Record<string, string> = TIPO_SIMULADO_LABEL;
  protected readonly selectionLabel = TIPO_SELECAO_LABEL;

  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Simulado | null,
  );
  private readonly changed = signal<Simulado | null>(null);
  protected readonly simulado = computed(() => this.changed() ?? this.loaded.data());

  protected readonly attempts = remote(
    () => Number(this.id()),
    (id) => this.attemptApi.list(id, { size: 20, sort: 'inicio,desc' }),
    emptyPage<TentativaResumo>(),
  );

  protected readonly questions = remote(
    () => (this.staff() ? Number(this.id()) : undefined),
    (id) => this.api.questoes(id),
    [] as SimuladoQuestao[],
  );

  protected readonly searchText = signal('');
  protected readonly candidates = remote(
    () => (this.staff() && this.searchText() ? this.searchText() : undefined),
    (texto) => this.questionApi.list({ texto, status: 'PUBLICADA' }, { size: 8, sort: 'id' }),
    emptyPage<QuestaoResumo>(),
  );

  protected readonly available = computed(() => {
    const linked = new Set(this.questions.data().map((question) => question.idQuestao));
    return this.candidates.data().conteudo.filter((question) => !linked.has(question.id));
  });

  protected readonly error = signal('');
  protected readonly feedback = signal('');
  protected readonly busy = signal(false);

  protected readonly questionColumns: TableColumn<SimuladoQuestao>[] = [
    { key: 'ordem', header: 'Nº', width: '1%' },
    { key: 'enunciado', header: 'Questão' },
    { key: 'pontos', header: 'Pontos', align: 'right' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly candidateColumns: TableColumn<QuestaoResumo>[] = [
    { key: 'enunciado', header: 'Questão' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly attemptColumns: TableColumn<TentativaResumo>[] = [
    { key: 'inicio', header: 'Início' },
    { key: 'status', header: 'Situação' },
    { key: 'percentual', header: 'Aproveitamento', align: 'right' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly trackById = (row: { id: number }) => row.id;

  protected excerpt(text: string): string {
    return text.length > 120 ? `${text.slice(0, 120)}…` : text;
  }

  protected start(): void {
    this.busy.set(true);
    this.error.set('');

    this.api.iniciar(Number(this.id())).subscribe({
      next: (attempt) => this.router.navigate(['/tentativas', attempt.id]),
      error: (error) => {
        this.busy.set(false);
        this.error.set(messageOf(error));
      },
    });
  }

  protected change(label: string, call: (id: number) => ReturnType<SimuladoApi['publicar']>): void {
    this.busy.set(true);
    this.error.set('');
    this.feedback.set('');

    call(Number(this.id())).subscribe({
      next: (simulado) => {
        this.changed.set(simulado);
        this.busy.set(false);
        this.feedback.set(label);
      },
      error: (error) => {
        this.busy.set(false);
        this.error.set(messageOf(error));
      },
    });
  }

  protected publish(): void {
    this.change('Simulado publicado.', (id) => this.api.publicar(id));
  }

  protected close(): void {
    this.change('Simulado encerrado.', (id) => this.api.encerrar(id));
  }

  protected deactivate(): void {
    this.change('Simulado inativado.', (id) => this.api.inativar(id));
  }

  protected addQuestion(question: QuestaoResumo): void {
    this.error.set('');
    this.api
      .adicionarQuestao(Number(this.id()), { idQuestao: question.id, ordem: null, pontos: null })
      .subscribe({
        next: () => this.questions.reload(),
        error: (error) => this.error.set(messageOf(error)),
      });
  }

  protected removeQuestion(question: SimuladoQuestao): void {
    this.error.set('');
    this.api.removerQuestao(Number(this.id()), question.idQuestao).subscribe({
      next: () => this.questions.reload(),
      error: (error) => this.error.set(messageOf(error)),
    });
  }

  protected async remove(): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Excluir simulado',
      message: 'A exclusão só é permitida para simulados sem tentativas. Deseja continuar?',
      confirmLabel: 'Excluir',
      danger: true,
    });

    if (!confirmed) {
      return;
    }

    this.api.remove(Number(this.id())).subscribe({
      next: () => this.router.navigate(['/simulados']),
      error: (error) => this.error.set(messageOf(error)),
    });
  }
}

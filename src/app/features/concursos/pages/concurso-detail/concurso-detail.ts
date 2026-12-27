import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConcursoApi } from '../../../../core/api/concurso.api';
import { messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import { Concurso, TIPO_AVALIACAO_LABEL } from '../../../../core/models/concurso.model';
import { QuestaoResumo } from '../../../../core/models/question.model';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

@Component({
  selector: 'app-concurso-detail',
  imports: [Alert, DataTable, Header, Page, Pagination, RouterLink, StatusBadge, TableCell],
  templateUrl: './concurso-detail.html',
  styleUrl: './concurso-detail.scss',
})
export class ConcursoDetail {
  readonly id = input.required<string>();

  private readonly api = inject(ConcursoApi);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly typeLabel: Record<string, string> = TIPO_AVALIACAO_LABEL;
  protected readonly page = signal(0);

  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Concurso | null,
  );
  protected readonly questions = remote(
    () => ({ id: Number(this.id()), page: this.page() }),
    ({ id, page }) => this.api.questoes(id, '', { page, size: 10, sort: 'caderno,numero' }),
    emptyPage<QuestaoResumo>(),
  );

  protected readonly changed = signal<Concurso | null>(null);
  protected readonly contest = computed(() => this.changed() ?? this.loaded.data());
  protected readonly error = signal('');
  protected readonly feedback = signal('');
  protected readonly busy = signal(false);

  protected readonly columns = computed<TableColumn<QuestaoResumo>[]>(() => [
    { key: 'numero', header: 'Nº', width: '1%' },
    { key: 'enunciado', header: 'Questão' },
    ...(this.staff() ? [{ key: 'status', header: 'Situação' }] : []),
    { key: 'action', header: 'Ação', align: 'right' as const, width: '1%' },
  ]);

  protected readonly trackById = (question: QuestaoResumo) => question.id;

  protected change(label: string, call: (id: number) => ReturnType<ConcursoApi['publicar']>): void {
    this.busy.set(true);
    this.error.set('');
    this.feedback.set('');

    call(Number(this.id())).subscribe({
      next: (contest) => {
        this.changed.set(contest);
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
    this.change('Prova publicada.', (id) => this.api.publicar(id));
  }

  protected close(): void {
    this.change('Prova encerrada.', (id) => this.api.encerrar(id));
  }

  protected async archive(): Promise<void> {
    if (
      await this.confirm.ask({
        title: 'Arquivar prova',
        message: 'A prova deixará de aparecer para os alunos. Deseja continuar?',
        confirmLabel: 'Arquivar',
      })
    ) {
      this.change('Prova arquivada.', (id) => this.api.arquivar(id));
    }
  }

  protected async remove(): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Excluir prova',
      message: 'A exclusão só é permitida para provas sem questões. Deseja continuar?',
      confirmLabel: 'Excluir',
      danger: true,
    });

    if (!confirmed) {
      return;
    }

    this.api.remove(Number(this.id())).subscribe({
      next: () => this.router.navigate(['/provas']),
      error: (error) => this.error.set(messageOf(error)),
    });
  }

  protected excerpt(text: string): string {
    return text.length > 140 ? `${text.slice(0, 140)}…` : text;
  }
}

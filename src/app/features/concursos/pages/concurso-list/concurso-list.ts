import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConcursoApi } from '../../../../core/api/concurso.api';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import {
  Concurso,
  StatusConcurso,
  TIPO_AVALIACAO_LABEL,
  TipoAvaliacao,
} from '../../../../core/models/concurso.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';
import { optionsOf } from '../../../../shared/forms/options';

const STATUS_OPTIONS: { value: StatusConcurso; label: string }[] = [
  { value: 'RASCUNHO', label: 'Rascunho' },
  { value: 'PUBLICADO', label: 'Publicado' },
  { value: 'ENCERRADO', label: 'Encerrado' },
  { value: 'ARQUIVADO', label: 'Arquivado' },
];

@Component({
  selector: 'app-concurso-list',
  imports: [
    Alert,
    DataTable,
    Header,
    Icon,
    Page,
    Pagination,
    RouterLink,
    SearchBar,
    StatusBadge,
    TableCell,
  ],
  templateUrl: './concurso-list.html',
  styleUrl: './concurso-list.scss',
})
export class ConcursoList {
  private readonly api = inject(ConcursoApi);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly types = optionsOf(TIPO_AVALIACAO_LABEL);
  protected readonly statuses = STATUS_OPTIONS;
  protected readonly typeLabel: Record<string, string> = TIPO_AVALIACAO_LABEL;

  protected readonly text = signal('');
  protected readonly type = signal<TipoAvaliacao | ''>('');
  protected readonly status = signal<StatusConcurso | ''>('');
  protected readonly page = signal(0);

  protected readonly contests = remote(
    () => ({
      texto: this.text(),
      tipo: this.type(),
      status: this.status(),
      page: this.page(),
    }),
    ({ page, ...filter }) => this.api.list(filter, { page, size: 10, sort: 'anoProva,desc' }),
    emptyPage<Concurso>(),
  );

  protected readonly columns = computed<TableColumn<Concurso>[]>(() => [
    { key: 'nome', header: 'Prova' },
    { key: 'banca', header: 'Banca' },
    { key: 'anoProva', header: 'Ano' },
    ...(this.staff() ? [{ key: 'status', header: 'Situação' }] : []),
    { key: 'action', header: 'Ação', align: 'right' as const, width: '1%' },
  ]);

  protected readonly trackById = (contest: Concurso) => contest.id;

  protected search(text: string): void {
    this.text.set(text);
    this.page.set(0);
  }

  protected setType(value: string): void {
    this.type.set(value as TipoAvaliacao | '');
    this.page.set(0);
  }

  protected setStatus(value: string): void {
    this.status.set(value as StatusConcurso | '');
    this.page.set(0);
  }
}

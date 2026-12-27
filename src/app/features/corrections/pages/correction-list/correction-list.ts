import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import { TentativaResumo } from '../../../../core/models/simulado.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

@Component({
  selector: 'app-correction-list',
  imports: [Alert, DataTable, DatePipe, Header, Page, Pagination, RouterLink, TableCell],
  templateUrl: './correction-list.html',
  styleUrl: './correction-list.scss',
})
export class CorrectionList {
  private readonly api = inject(AttemptApi);

  protected readonly page = signal(0);
  protected readonly attempts = remote(
    () => this.page(),
    (page) => this.api.pending({ page, size: 10, sort: 'finalizacao' }),
    emptyPage<TentativaResumo>(),
  );

  protected readonly columns: TableColumn<TentativaResumo>[] = [
    { key: 'nomeSimulado', header: 'Simulado' },
    { key: 'idUsuario', header: 'Aluno' },
    { key: 'finalizacao', header: 'Finalizada em' },
    { key: 'pendentesCorrecao', header: 'Pendentes', align: 'center' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly trackById = (attempt: TentativaResumo) => attempt.id;
}

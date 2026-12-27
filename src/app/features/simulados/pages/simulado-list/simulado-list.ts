import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SimuladoApi } from '../../../../core/api/simulado.api';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import {
  Simulado,
  StatusSimulado,
  TIPO_SIMULADO_LABEL,
} from '../../../../core/models/simulado.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

const STATUSES: { value: StatusSimulado; label: string }[] = [
  { value: 'RASCUNHO', label: 'Rascunho' },
  { value: 'PUBLICADO', label: 'Publicado' },
  { value: 'ENCERRADO', label: 'Encerrado' },
  { value: 'INATIVO', label: 'Inativo' },
];

@Component({
  selector: 'app-simulado-list',
  imports: [
    Alert,
    DataTable,
    DatePipe,
    Header,
    Icon,
    Page,
    Pagination,
    RouterLink,
    StatusBadge,
    TableCell,
  ],
  templateUrl: './simulado-list.html',
  styleUrl: './simulado-list.scss',
})
export class SimuladoList {
  private readonly api = inject(SimuladoApi);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly typeLabel: Record<string, string> = TIPO_SIMULADO_LABEL;
  protected readonly statuses = STATUSES;
  readonly situacao = input<string>('');
  protected readonly status = linkedSignal<StatusSimulado | ''>(
    () => this.situacao() as StatusSimulado | '',
  );
  protected readonly page = signal(0);

  protected readonly simulados = remote(
    () => ({ status: this.status(), page: this.page() }),
    ({ status, page }) => this.api.list({ status }, { page, size: 10, sort: 'id,desc' }),
    emptyPage<Simulado>(),
  );

  protected readonly columns = computed<TableColumn<Simulado>[]>(() => [
    { key: 'nome', header: 'Simulado' },
    { key: 'tempo', header: 'Tempo' },
    ...(this.staff()
      ? [{ key: 'status', header: 'Situação' }]
      : [{ key: 'disponivelFim', header: 'Disponível até' }]),
    { key: 'action', header: 'Ação', align: 'right' as const, width: '1%' },
  ]);

  protected readonly trackById = (simulado: Simulado) => simulado.id;

  protected setStatus(value: string): void {
    this.status.set(value as StatusSimulado | '');
    this.page.set(0);
  }
}

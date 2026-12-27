import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserApi } from '../../../../core/api/user.api';
import { messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import { PERFIL_LABEL } from '../../../../core/models/auth.model';
import { Usuario } from '../../../../core/models/user.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { Page } from '../../../../shared/components/page/page';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { TableCell } from '../../../../shared/directives/table-cell.directive';

@Component({
  selector: 'app-user-list',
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
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList {
  private readonly api = inject(UserApi);

  protected readonly profileLabel: Record<string, string> = PERFIL_LABEL;
  protected readonly page = signal(0);
  protected readonly error = signal('');
  protected readonly users = remote(
    () => this.page(),
    (page) => this.api.list(undefined, { page, size: 10, sort: 'nome' }),
    emptyPage<Usuario>(),
  );

  protected readonly columns: TableColumn<Usuario>[] = [
    { key: 'nome', header: 'Usuário' },
    { key: 'perfis', header: 'Perfis' },
    { key: 'ativo', header: 'Situação' },
    { key: 'ultimoLogin', header: 'Último acesso' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly trackById = (user: Usuario) => user.id;

  protected toggle(user: Usuario): void {
    this.error.set('');

    this.api.setActive(user.id, !user.ativo).subscribe({
      next: () => this.users.reload(),
      error: (error) => this.error.set(messageOf(error)),
    });
  }
}

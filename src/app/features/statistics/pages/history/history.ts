import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { TableCell } from '../../../../shared/directives/table-cell.directive';
import { DateInput } from '../../../../shared/components/date-input/date-input';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { AnswerRecord } from '../../models/answer-record.model';
import { HistoryService } from '../../services/history.service';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-history',
  imports: [Page, DatePipe, FormsModule, RouterLink, DataTable, TableCell, DateInput, Header, Icon],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History {
  private readonly historyService = inject(HistoryService);

  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly records = computed(() =>
    this.historyService.findByPeriod(this.from(), this.to()),
  );

  protected readonly columns: TableColumn<AnswerRecord>[] = [
    { key: 'date', header: 'Data' },
    { key: 'discipline', header: 'Disciplina' },
    { key: 'correct', header: 'Resultado', align: 'center' },
    { key: 'action', header: 'Ação', align: 'right' },
  ];
}

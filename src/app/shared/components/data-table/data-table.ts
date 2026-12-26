import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChildren, input } from '@angular/core';
import { TableColumn } from './data-table.model';
import { TableCell } from '../../directives/table-cell.directive';

@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<readonly T[]>();
  readonly caption = input('');
  readonly emptyMessage = input('Nenhum registro encontrado.');
  readonly trackBy = input<(row: T) => unknown>((row) => row);

  private readonly cells = contentChildren(TableCell);

  protected readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.column(), cell.template])),
  );

  protected valueOf(column: TableColumn<T>, row: T): unknown {
    return column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
  }
}

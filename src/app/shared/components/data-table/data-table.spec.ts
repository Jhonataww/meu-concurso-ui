import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataTable } from './data-table';
import { TableColumn } from './data-table.model';
import { TableCell } from '../../directives/table-cell.directive';

@Component({
  imports: [DataTable, TableCell],
  template: `
    <app-data-table [columns]="columns" [rows]="rows">
      <ng-template appTableCell="action" let-row>
        <button type="button" (click)="clicked = row.name">Abrir</button>
      </ng-template>
    </app-data-table>
  `,
})
class Host {
  columns: TableColumn<{ name: string }>[] = [
    { key: 'name', header: 'Nome' },
    { key: 'action', header: 'Ação' },
  ];
  rows = [{ name: 'Primeiro' }];
  clicked = '';
}

describe('DataTable', () => {
  it('mostra valores e permite componentes na célula', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('td')?.textContent?.trim()).toBe('Primeiro');

    element.querySelector('button')!.click();
    expect(fixture.componentInstance.clicked).toBe('Primeiro');
  });
});

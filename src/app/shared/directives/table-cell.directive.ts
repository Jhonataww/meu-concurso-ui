import { Directive, TemplateRef, inject, input } from '@angular/core';

export interface TableCellContext<T = any> {
  $implicit: T;
  value: unknown;
  index: number;
}

@Directive({
  selector: 'ng-template[appTableCell]',
})
export class TableCell {
  readonly column = input.required<string>({ alias: 'appTableCell' });
  readonly template = inject<TemplateRef<TableCellContext>>(TemplateRef);
}

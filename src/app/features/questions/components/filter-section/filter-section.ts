import { Component, input, model } from '@angular/core';
import { FilterOption } from '../../../../core/models/filter.model';

@Component({
  selector: 'app-filter-section',
  templateUrl: './filter-section.html',
  styleUrl: './filter-section.scss',
})
export class FilterSection {
  readonly heading = input.required<string>();
  readonly options = input<FilterOption[]>([]);
  readonly showAllChip = input(true);
  readonly selected = model<string[]>([]);

  protected toggle(id: string): void {
    this.selected.update((selected) =>
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
  }
}

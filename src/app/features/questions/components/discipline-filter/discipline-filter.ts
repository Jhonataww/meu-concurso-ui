import { Component, input, model } from '@angular/core';
import { FilterOption } from '../../models/question-filters.model';
import { FilterSection } from '../filter-section/filter-section';

@Component({
  selector: 'app-discipline-filter',
  imports: [FilterSection],
  templateUrl: './discipline-filter.html',
  styleUrl: './discipline-filter.scss',
})
export class DisciplineFilter {
  readonly disciplines = input.required<FilterOption[]>();
  readonly selected = model<string[]>([]);

  protected selectAll(): void {
    this.selected.set(this.disciplines().map((discipline) => discipline.id));
  }
}

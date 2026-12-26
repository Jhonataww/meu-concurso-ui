import { Injectable, signal } from '@angular/core';
import { QuestionFilters } from '../models/filter.model';

const emptyFilters = (): QuestionFilters => ({
  query: '',
  disciplines: [],
  contents: [],
  topics: [],
  tags: [],
});

@Injectable({ providedIn: 'root' })
export class FilterStateService {
  readonly filters = signal<QuestionFilters>(emptyFilters());

  update(changes: Partial<QuestionFilters>): void {
    this.filters.update((filters) => ({ ...filters, ...changes }));
  }

  clear(): void {
    this.filters.set(emptyFilters());
  }
}

import { Injectable, signal } from '@angular/core';
import { QuestionFilters, emptyFilters } from '../models/question-filters.model';

@Injectable({ providedIn: 'root' })
export class QuestionFilterState {
  readonly filters = signal<QuestionFilters>(emptyFilters());

  update(changes: Partial<QuestionFilters>): void {
    this.filters.update((filters) => ({ ...filters, ...changes }));
  }

  clear(): void {
    this.filters.set(emptyFilters());
  }
}

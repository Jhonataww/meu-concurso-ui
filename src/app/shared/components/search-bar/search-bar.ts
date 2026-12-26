import { Component, input, model, output } from '@angular/core';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-search-bar',
  imports: [Icon],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss',
})
export class SearchBar {
  readonly value = model('');
  readonly placeholder = input('Pesquisar...');
  readonly showFilterButton = input(false);
  readonly search = output<string>();
  readonly filter = output<void>();

  protected submit(event: Event): void {
    event.preventDefault();
    this.search.emit(this.value().trim());
  }
}

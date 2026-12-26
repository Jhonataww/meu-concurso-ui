import { Component, input } from '@angular/core';

@Component({
  selector: 'app-grid',
  templateUrl: './grid.html',
  styleUrl: './grid.scss',
  host: { '[style.--grid-min]': 'minItemWidth()' },
})
export class Grid {
  readonly minItemWidth = input('18rem');
}

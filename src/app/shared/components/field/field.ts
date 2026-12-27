import { Component, input } from '@angular/core';

@Component({
  selector: 'app-field',
  templateUrl: './field.html',
  styleUrl: './field.scss',
})
export class Field {
  readonly label = input.required<string>();
  readonly controlId = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);
}

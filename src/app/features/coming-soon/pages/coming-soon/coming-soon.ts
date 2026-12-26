import { Component, input } from '@angular/core';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-coming-soon',
  imports: [Page, Header],
  templateUrl: './coming-soon.html',
  styleUrl: './coming-soon.scss',
})
export class ComingSoon {
  readonly heading = input.required<string>();
  readonly message = input<string>();
}

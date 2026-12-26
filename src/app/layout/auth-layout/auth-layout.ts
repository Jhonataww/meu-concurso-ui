import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  host: { '[class.desktop]': 'isDesktop()' },
})
export class AuthLayout {
  protected readonly isDesktop = inject(LayoutService).isDesktop;
}

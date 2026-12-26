import { Location } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-header',
  imports: [Icon],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  readonly heading = input.required<string>();
  readonly backTo = input('/');

  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;

    if ((state?.navigationId ?? 1) > 1) {
      this.location.back();
    } else {
      this.router.navigateByUrl(this.backTo());
    }
  }
}

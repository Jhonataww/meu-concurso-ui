import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { LayoutService } from '../../core/services/layout.service';
import { Navigation } from './navigation/navigation';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Navigation],
  host: { '[class.desktop]': 'isDesktop()' },
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private readonly route = inject(ActivatedRoute);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  protected readonly isDesktop = inject(LayoutService).isDesktop;

  private readonly hiddenByRoute = signal(false);

  protected readonly showNavigation = computed(() => this.isDesktop() || !this.hiddenByRoute());

  protected onActivate(): void {
    let current = this.route.snapshot;

    while (current.firstChild) {
      current = current.firstChild;
    }

    this.hiddenByRoute.set(!!current.data['hideNavigation']);
    this.content().nativeElement.scrollTop = 0;
  }
}

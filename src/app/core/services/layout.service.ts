import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

export const DESKTOP_QUERY = '(min-width: 960px)';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly observer = inject(BreakpointObserver);

  readonly isDesktop = toSignal(
    this.observer.observe(DESKTOP_QUERY).pipe(map((state) => state.matches)),
    { initialValue: this.observer.isMatched(DESKTOP_QUERY) },
  );
}

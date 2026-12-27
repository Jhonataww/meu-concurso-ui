import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { ToastService } from './toast.service';

const CONTROLS = 'input.ng-invalid, select.ng-invalid, textarea.ng-invalid';
const PRESSABLE =
  'button, a.primary-button, a.secondary-button, a.danger-button, a.icon-button, a.link-button, [role="tab"]';

@Injectable({ providedIn: 'root' })
export class InteractionFeedback {
  private readonly document = inject(DOCUMENT);
  private readonly toast = inject(ToastService);
  private started = false;

  start(): void {
    if (this.started || !this.document.defaultView) {
      return;
    }

    this.started = true;
    this.document.addEventListener('submit', (event) => this.afterSubmit(event), true);
    this.document.addEventListener('click', (event) => this.afterClick(event), true);
  }

  private afterSubmit(event: Event): void {
    const form = event.target as HTMLFormElement;

    setTimeout(() => {
      const invalid = form.querySelector<HTMLElement>(CONTROLS);

      if (!invalid || !invalid.classList.contains('ng-touched')) {
        return;
      }

      invalid.scrollIntoView({ block: 'center', behavior: 'smooth' });
      invalid.focus({ preventScroll: true });
      invalid.classList.remove('shake');
      void invalid.offsetWidth;
      invalid.classList.add('shake');
      invalid.addEventListener('animationend', () => invalid.classList.remove('shake'), {
        once: true,
      });
      this.toast.warning('Revise os campos destacados.');
    });
  }

  private afterClick(event: Event): void {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(PRESSABLE);

    if (!target || (target as HTMLButtonElement).disabled) {
      return;
    }

    navigator.vibrate?.(12);
    target.classList.remove('pulse');
    void target.offsetWidth;
    target.classList.add('pulse');
    target.addEventListener('animationend', () => target.classList.remove('pulse'), { once: true });
  }
}

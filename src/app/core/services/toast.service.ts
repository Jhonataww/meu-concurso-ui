import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

const DURATION: Record<ToastType, number> = { success: 4000, warning: 5500, error: 7000 };
const LIMIT = 4;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  readonly toasts = signal<Toast[]>([]);

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  warning(message: string): void {
    this.show('warning', message);
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((items) => items.filter((item) => item.id !== id));
  }

  private show(type: ToastType, message: string): void {
    const duplicate = this.toasts().find((item) => item.type === type && item.message === message);

    if (duplicate) {
      this.dismiss(duplicate.id);
    }

    const id = this.nextId++;
    this.toasts.update((items) => [...items, { id, type, message }].slice(-LIMIT));
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), DURATION[type]),
    );
  }
}

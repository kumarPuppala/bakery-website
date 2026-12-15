import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  text: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private counter = 0;
  private readonly toastSignal = signal<ToastMessage[]>([]);

  readonly toasts = this.toastSignal.asReadonly();

  show(text: string, type: ToastType = 'info', durationMs = 4500): void {
    const id = ++this.counter;
    this.toastSignal.update((toasts) => [...toasts, { id, text, type }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  success(text: string): void {
    this.show(text, 'success', 4000);
  }

  error(text: string): void {
    this.show(text, 'error', 6500);
  }

  info(text: string): void {
    this.show(text, 'info', 4500);
  }

  dismiss(id: number): void {
    this.toastSignal.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}

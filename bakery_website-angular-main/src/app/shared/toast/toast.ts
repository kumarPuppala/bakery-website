import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toasts',
  imports: [],
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toasts {
  protected readonly toastService = inject(ToastService);
}

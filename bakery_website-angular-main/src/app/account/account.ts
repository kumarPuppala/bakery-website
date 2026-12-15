import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import {
  Order,
  ORDER_STATUS_LABELS,
  OrderService,
  OrderStatus,
  fulfillmentDetail as orderFulfillmentDetail,
  fulfillmentLabel as orderFulfillmentLabel,
} from '../services/order.service';

@Component({
  selector: 'app-account',
  imports: [CommonModule, RouterLink],
  templateUrl: './account.html',
  styleUrl: './account.css',
})
export class Account implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);

  protected readonly user = this.authService.currentUser;
  protected readonly orders = signal<Order[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.loadOrders();
  }

  protected statusLabel(status: OrderStatus): string {
    return ORDER_STATUS_LABELS[status];
  }

  protected fulfillmentLabel(order: Order): string {
    return orderFulfillmentLabel(order);
  }

  protected fulfillmentDetail(order: Order): string {
    return orderFulfillmentDetail(order);
  }

  protected orderNumber(id: string): string {
    return id.slice(-6).toUpperCase();
  }

  protected formatDate(date: string): string {
    return new Date(date).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  protected initials(): string {
    const name = this.user()?.name ?? '';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  protected memberSince(): string {
    const created = this.user()?.createdAt;
    if (!created) {
      return '—';
    }
    return new Date(created).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.error.set('');

    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your orders. Please try again.');
        this.loading.set(false);
      },
    });
  }
}

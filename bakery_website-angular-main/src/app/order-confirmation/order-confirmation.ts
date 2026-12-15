import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  FULFILLMENT_LABELS,
  Order,
  ORDER_STATUS_LABELS,
  OrderService,
  OrderStatus,
  fulfillmentDetail,
  fulfillmentLabel,
} from '../services/order.service';

@Component({
  selector: 'app-order-confirmation',
  imports: [CommonModule, RouterLink],
  templateUrl: './order-confirmation.html',
  styleUrl: './order-confirmation.css',
})
export class OrderConfirmation implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);

  protected readonly order = signal<Order | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error.set('We could not find this order.');
      this.loading.set(false);
      return;
    }

    this.orderService.getOrder(id).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('We could not find this order. Please check your order history.');
        this.loading.set(false);
      },
    });
  }

  protected orderNumber(): string {
    return this.order()?._id.slice(-6).toUpperCase() ?? '';
  }

  protected formatDate(): string {
    const order = this.order();
    return order
      ? new Date(order.date).toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '';
  }

  protected statusLabel(): string {
    const order = this.order();
    return order ? ORDER_STATUS_LABELS[order.status] : '';
  }

  protected fulfillmentTitle(): string {
    const order = this.order();
    return order ? fulfillmentLabel(order) : FULFILLMENT_LABELS.pickup;
  }

  protected fulfillmentDetail(): string {
    const order = this.order();
    return order ? fulfillmentDetail(order) : '';
  }

  protected paymentLabel(): string {
    switch (this.order()?.fulfillment ?? 'pickup') {
      case 'delivery':
        return 'Total to pay on delivery';
      case 'dineIn':
        return 'Total to pay at the counter';
      default:
        return 'Total to pay at pickup';
    }
  }

  protected paymentNote(): string {
    switch (this.order()?.fulfillment ?? 'pickup') {
      case 'delivery':
        return "We'll bring your order to your address. Pay on delivery — no online payment needed.";
      case 'dineIn':
        return "We'll bring your order to your table. Pay at the counter when you're ready.";
      default:
        return 'Pay at pickup — no online payment needed. Keep your order number handy.';
    }
  }

  protected paymentIcon(): string {
    switch (this.order()?.fulfillment ?? 'pickup') {
      case 'delivery':
        return '🛵';
      case 'dineIn':
        return '☕';
      default:
        return '🧾';
    }
  }
}

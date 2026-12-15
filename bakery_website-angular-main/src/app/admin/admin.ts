import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Order,
  ORDER_STATUS_LABELS,
  OrderService,
  OrderStatus,
  fulfillmentDetail as orderFulfillmentDetail,
  fulfillmentLabel as orderFulfillmentLabel,
} from '../services/order.service';
import { MenuItem, MenuService } from '../services/menu.service';
import { ContactMessage, ContactService } from '../services/contact.service';
import { ToastService } from '../shared/toast/toast.service';

type AdminTab = 'orders' | 'menu' | 'messages';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly menuService = inject(MenuService);
  private readonly contactService = inject(ContactService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly statusOptions: OrderStatus[] = [
    'placed',
    'preparing',
    'ready',
    'completed',
    'cancelled',
  ];
  protected readonly statusLabels = ORDER_STATUS_LABELS;

  protected readonly tab = signal<AdminTab>('orders');

  protected readonly orders = signal<Order[]>([]);
  protected readonly loadingOrders = signal(true);
  protected readonly statusFilter = signal<OrderStatus | 'all'>('all');
  protected readonly savingStatusId = signal<string | null>(null);

  protected readonly menuItems = signal<MenuItem[]>([]);
  protected readonly loadingMenu = signal(true);
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly savingItem = signal(false);

  protected readonly messages = signal<ContactMessage[]>([]);
  protected readonly loadingMessages = signal(true);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    category: ['Pastries', [Validators.required]],
    image: [''],
  });

  protected readonly categoryOptions = ['Breads', 'Pastries', 'Cakes & Pies', 'Sweets'];

  protected readonly filteredOrders = computed(() => {
    const filter = this.statusFilter();
    const orders = this.orders();
    return filter === 'all' ? orders : orders.filter((order) => order.status === filter);
  });

  protected readonly ordersToday = computed(() => {
    const today = new Date().toDateString();
    return this.orders().filter((order) => new Date(order.date).toDateString() === today).length;
  });

  protected readonly revenueToday = computed(() => {
    const today = new Date().toDateString();
    return this.orders()
      .filter(
        (order) => new Date(order.date).toDateString() === today && order.status !== 'cancelled'
      )
      .reduce((sum, order) => sum + order.total, 0);
  });

  protected readonly pendingOrders = computed(
    () =>
      this.orders().filter(
        (order) => order.status === 'placed' || order.status === 'preparing'
      ).length
  );

  ngOnInit(): void {
    this.loadOrders();
    this.loadMenu();
    this.loadMessages();
  }

  protected orderNumber(id: string): string {
    return id.slice(-6).toUpperCase();
  }

  protected fulfillmentLabel(order: Order): string {
    return orderFulfillmentLabel(order);
  }

  protected fulfillmentDetail(order: Order): string {
    return orderFulfillmentDetail(order);
  }

  protected fulfillmentPhone(order: Order): string {
    return order.contactPhone ? `📞 ${order.contactPhone}` : '';
  }

  protected formatDate(date: string): string {
    return new Date(date).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  protected setStatusFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(value === 'all' ? 'all' : (value as OrderStatus));
  }

  protected updateStatus(order: Order, status: OrderStatus): void {
    if (order.status === status || this.savingStatusId()) {
      return;
    }

    this.savingStatusId.set(order._id);
    this.orderService.updateOrderStatus(order._id, status).subscribe({
      next: (updated) => {
        this.orders.update((orders) =>
          orders.map((existing) => (existing._id === updated._id ? updated : existing))
        );
        this.savingStatusId.set(null);
        this.toastService.success(
          `Order #${this.orderNumber(updated._id)} is now “${ORDER_STATUS_LABELS[updated.status]}”.`
        );
      },
      error: () => {
        this.savingStatusId.set(null);
        this.toastService.error('Could not update the order status. Please try again.');
      },
    });
  }

  protected startCreate(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '', price: 0, category: 'Pastries', image: '' });
    this.showForm.set(true);
  }

  protected startEdit(item: MenuItem): void {
    this.editingId.set(item.id);
    this.form.setValue({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category ?? 'Pastries',
      image: item.image ?? '',
    });
    this.showForm.set(true);
  }

  protected cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  protected submitItem(): void {
    if (this.savingItem()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.savingItem.set(true);
    const value = this.form.getRawValue();
    const editingId = this.editingId();

    if (editingId !== null) {
      this.menuService.updateMenuItem(editingId, value).subscribe({
        next: (updated) => {
          this.menuItems.update((items) =>
            items.map((item) => (item.id === updated.id ? updated : item))
          );
          this.savingItem.set(false);
          this.showForm.set(false);
          this.editingId.set(null);
          this.toastService.success(`“${updated.name}” updated.`);
        },
        error: (error) => {
          this.savingItem.set(false);
          this.toastService.error(error?.error?.message || 'Could not update the menu item.');
        },
      });
      return;
    }

    const nextId = this.menuItems().reduce((max, item) => Math.max(max, item.id), 0) + 1;
    this.menuService.createMenuItem({ id: nextId, ...value }).subscribe({
      next: (created) => {
        this.menuItems.update((items) => [...items, created].sort((a, b) => a.id - b.id));
        this.savingItem.set(false);
        this.showForm.set(false);
        this.toastService.success(`“${created.name}” added to the menu.`);
      },
      error: (error) => {
        this.savingItem.set(false);
        this.toastService.error(error?.error?.message || 'Could not create the menu item.');
      },
    });
  }

  protected deleteItem(item: MenuItem): void {
    const confirmed = window.confirm(`Delete “${item.name}” from the menu?`);
    if (!confirmed) {
      return;
    }

    this.menuService.deleteMenuItem(item.id).subscribe({
      next: () => {
        this.menuItems.update((items) => items.filter((existing) => existing.id !== item.id));
        this.toastService.success(`“${item.name}” deleted.`);
      },
      error: () => {
        this.toastService.error('Could not delete the menu item.');
      },
    });
  }

  private loadOrders(): void {
    this.loadingOrders.set(true);
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loadingOrders.set(false);
      },
      error: () => {
        this.loadingOrders.set(false);
        this.toastService.error('Could not load orders.');
      },
    });
  }

  private loadMenu(): void {
    this.loadingMenu.set(true);
    this.menuService.getMenuItems().subscribe({
      next: (items) => {
        this.menuItems.set(items);
        this.loadingMenu.set(false);
      },
      error: () => {
        this.loadingMenu.set(false);
        this.toastService.error('Could not load the menu.');
      },
    });
  }

  private loadMessages(): void {
    this.loadingMessages.set(true);
    this.contactService.getMessages().subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.loadingMessages.set(false);
      },
      error: () => {
        this.loadingMessages.set(false);
        this.toastService.error('Could not load contact messages.');
      },
    });
  }
}

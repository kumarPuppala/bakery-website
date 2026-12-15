import { Component, OnInit, ChangeDetectorRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../services/cart.service';
import {
  FULFILLMENT_HINTS,
  FULFILLMENT_LABELS,
  FulfillmentMethod,
  OrderPayload,
  OrderService,
} from '../services/order.service';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../shared/toast/toast.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);

  cartItems: CartItem[] = [];
  totalPrice = 0;

  protected readonly submitting = signal(false);
  protected readonly fulfillmentLabels = FULFILLMENT_LABELS;
  protected readonly fulfillmentOptions: {
    value: FulfillmentMethod;
    label: string;
    hint: string;
    icon: string;
  }[] = [
    { value: 'pickup', label: FULFILLMENT_LABELS.pickup, hint: FULFILLMENT_HINTS.pickup, icon: '🛍️' },
    { value: 'delivery', label: FULFILLMENT_LABELS.delivery, hint: FULFILLMENT_HINTS.delivery, icon: '🛵' },
    { value: 'dineIn', label: FULFILLMENT_LABELS.dineIn, hint: FULFILLMENT_HINTS.dineIn, icon: '☕' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    fulfillment: ['pickup' as FulfillmentMethod],
    contactPhone: ['', [Validators.pattern(/^[+()\-.\s\d]{7,20}$/)]],
    line1: [''],
    line2: [''],
    city: [''],
    state: [''],
    postalCode: [''],
    instructions: ['', [Validators.maxLength(300)]],
    tableNumber: ['', [Validators.maxLength(20)]],
    notes: ['', [Validators.maxLength(500)]],
  });

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe((items: CartItem[]) => {
      this.cartItems = items;
      this.calculateTotal();
      this.cdr.detectChanges();
    });

    this.syncFulfillmentValidators(this.form.controls.fulfillment.value);
    this.form.controls.fulfillment.valueChanges.subscribe((method) =>
      this.syncFulfillmentValidators(method)
    );
  }

  calculateTotal(): void {
    this.totalPrice = this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  updateQuantity(item: CartItem, newQuantity: number): void {
    if (newQuantity <= 0) {
      this.removeItem(item);
    } else {
      this.cartService.updateQuantity(item.id, newQuantity);
    }
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.id);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  checkout(): void {
    if (this.cartItems.length === 0) {
      this.toastService.info('Your cart is empty!');
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.toastService.info('Please sign in to place your order.');
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
      return;
    }

    if (this.submitting()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastService.error(
        this.form.controls.fulfillment.value === 'delivery'
          ? 'Please add a phone number and delivery address to continue.'
          : 'Please check the highlighted fields.'
      );
      return;
    }

    const value = this.form.getRawValue();
    const method = value.fulfillment;
    const payload: OrderPayload = {
      items: this.cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.quantity,
        price: item.price,
      })),
      fulfillment: method,
    };

    const phone = value.contactPhone.trim();
    if (phone) {
      payload.contactPhone = phone;
    }

    const notes = value.notes.trim();
    if (notes) {
      payload.notes = notes;
    }

    if (method === 'delivery') {
      payload.address = {
        line1: value.line1.trim(),
        line2: value.line2.trim(),
        city: value.city.trim(),
        state: value.state.trim(),
        postalCode: value.postalCode.trim(),
        instructions: value.instructions.trim(),
      };
    }

    if (method === 'dineIn' && value.tableNumber.trim()) {
      payload.tableNumber = value.tableNumber.trim();
    }

    this.submitting.set(true);
    this.orderService.placeOrder(payload).subscribe({
      next: (response) => {
        this.submitting.set(false);
        const nextStep =
          method === 'delivery'
            ? "We'll deliver it soon."
            : method === 'dineIn'
              ? "We'll bring it to your table."
              : "We'll have it ready for pickup.";
        this.toastService.success(
          `Order placed! Total: $${response.order.total.toFixed(2)}. ${nextStep}`
        );
        this.cartService.clearCart();
        this.router.navigate(['/order-confirmation', response.order._id]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toastService.error(
          err?.error?.message || 'Unable to place order. Please try again later.'
        );
      },
    });
  }

  continueShopping(): void {
    this.router.navigate(['/menu']);
  }

  private syncFulfillmentValidators(method: FulfillmentMethod): void {
    const delivery = method === 'delivery';
    const setRequired = (
      name: 'contactPhone' | 'line1' | 'city' | 'postalCode',
      minLength: number
    ): void => {
      const control = this.form.controls[name];
      control.setValidators(
        delivery ? [Validators.required, Validators.minLength(minLength)] : []
      );
      control.updateValueAndValidity({ emitEvent: false });
    };

    setRequired('contactPhone', 7);
    setRequired('line1', 3);
    setRequired('city', 2);
    setRequired('postalCode', 3);
  }
}

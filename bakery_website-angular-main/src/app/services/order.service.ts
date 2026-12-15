import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type OrderStatus = 'placed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type FulfillmentMethod = 'pickup' | 'delivery' | 'dineIn';

export interface DeliveryAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  instructions?: string;
}

export interface OrderItem {
  id: number;
  name: string;
  qty: number;
  price: number;
}

export interface OrderPayload {
  items: OrderItem[];
  fulfillment: FulfillmentMethod;
  contactPhone?: string;
  address?: DeliveryAddress;
  tableNumber?: string;
  notes?: string;
}

export interface Order {
  _id: string;
  userName: string;
  userEmail?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  date: string;
  fulfillment?: FulfillmentMethod;
  contactPhone?: string;
  address?: DeliveryAddress;
  tableNumber?: string;
  notes?: string;
}

export interface PlaceOrderResponse {
  message: string;
  order: Order;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Placed',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const FULFILLMENT_LABELS: Record<FulfillmentMethod, string> = {
  pickup: 'Pickup / takeaway',
  delivery: 'Delivery',
  dineIn: 'Dine-in',
};

export const FULFILLMENT_HINTS: Record<FulfillmentMethod, string> = {
  pickup: 'Collect at the bakery when your order is ready.',
  delivery: 'We deliver within the city — address and phone required.',
  dineIn: 'Enjoy your treats at the bakery. Pay at the counter.',
};

// Old orders were created before fulfilment existed and default to pickup.
export function fulfillmentLabel(order: Pick<Order, 'fulfillment'>): string {
  return FULFILLMENT_LABELS[order.fulfillment ?? 'pickup'];
}

export function fulfillmentDetail(order: Order): string {
  if (order.fulfillment === 'delivery' && order.address) {
    return [order.address.line1, order.address.line2, order.address.city, order.address.postalCode]
      .filter(Boolean)
      .join(', ');
  }

  if (order.fulfillment === 'dineIn' && order.tableNumber) {
    return `Table ${order.tableNumber}`;
  }

  return '';
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  placeOrder(order: OrderPayload): Observable<PlaceOrderResponse> {
    return this.http.post<PlaceOrderResponse>(this.apiUrl, order);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/mine`);
  }

  getOrder(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  updateOrderStatus(id: string, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${id}/status`, { status });
  }
}

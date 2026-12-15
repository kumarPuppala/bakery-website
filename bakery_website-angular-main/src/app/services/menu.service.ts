import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { timeout } from 'rxjs/operators';

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category?: string;
  image?: string;
  _id?: string; // MongoDB ObjectId
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  constructor(private http: HttpClient) {}

  getMenuItems() {
    return this.http.get<MenuItem[]>(`${environment.apiUrl}/menu`).pipe(
      timeout(5000)
    );
  }

  getMenuItem(id: number) {
    return this.http.get<MenuItem>(`${environment.apiUrl}/menu/${id}`).pipe(
      timeout(10000)
    );
  }

  createMenuItem(item: Omit<MenuItem, '_id' | 'createdAt' | 'updatedAt' | '__v'>) {
    return this.http.post<MenuItem>(`${environment.apiUrl}/menu`, item);
  }

  updateMenuItem(id: number, changes: Partial<MenuItem>) {
    return this.http.put<MenuItem>(`${environment.apiUrl}/menu/${id}`, changes);
  }

  deleteMenuItem(id: number) {
    return this.http.delete<{ message: string }>(`${environment.apiUrl}/menu/${id}`);
  }
}

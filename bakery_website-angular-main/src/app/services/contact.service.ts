import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactMessage extends ContactPayload {
  _id: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  constructor(private readonly http: HttpClient) {}

  sendMessage(payload: ContactPayload) {
    return this.http.post<{ message: string; contactMessage: ContactMessage }>(
      `${environment.apiUrl}/contact`,
      payload
    );
  }

  getMessages() {
    return this.http.get<ContactMessage[]>(`${environment.apiUrl}/contact`);
  }
}

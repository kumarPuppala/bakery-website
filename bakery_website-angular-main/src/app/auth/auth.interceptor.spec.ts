import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

const USER = {
  id: 'user-1',
  name: 'Ada Baker',
  email: 'ada@example.com',
  role: 'customer' as const,
};

function setup(): {
  client: HttpClient;
  http: HttpTestingController;
  auth: AuthService;
} {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
    ],
  });

  return {
    client: TestBed.inject(HttpClient),
    http: TestBed.inject(HttpTestingController),
    auth: TestBed.inject(AuthService),
  };
}

describe('authInterceptor', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('attaches the bearer token when a session exists', () => {
    localStorage.setItem('bakery-token', 'token-123');

    const { client, http } = setup();
    client.get('/api/menu').subscribe();

    const request = http.expectOne('/api/menu');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-123');
    request.flush([]);
    http.verify();
  });

  it('leaves anonymous requests untouched', () => {
    const { client, http } = setup();
    client.get('/api/menu').subscribe();

    const request = http.expectOne('/api/menu');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush([]);
    http.verify();
  });

  it('clears the session after a 401 from a protected endpoint', () => {
    localStorage.setItem('bakery-token', 'expired-token');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { client, http, auth } = setup();
    client.get('/api/orders/mine').subscribe({ error: () => undefined });

    const request = http.expectOne('/api/orders/mine');
    request.flush(
      { message: 'Invalid or expired token' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(auth.currentUser()).toBeNull();
    expect(localStorage.getItem('bakery-token')).toBeNull();
    http.verify();
  });

  it('keeps the session when a login request is rejected', () => {
    localStorage.setItem('bakery-token', 'token-123');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { client, http, auth } = setup();
    client.post(`${environment.apiUrl}/auth/login`, {}).subscribe({ error: () => undefined });

    const request = http.expectOne(`${environment.apiUrl}/auth/login`);
    request.flush(
      { message: 'Invalid email or password.' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(auth.currentUser()).toEqual(USER);
    expect(localStorage.getItem('bakery-token')).toBe('token-123');
    http.verify();
  });
});

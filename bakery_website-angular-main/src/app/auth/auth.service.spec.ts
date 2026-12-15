import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { AuthService, AuthUser } from './auth.service';
import { environment } from '../../environments/environment';

const USER: AuthUser = {
  id: 'user-1',
  name: 'Ada Baker',
  email: 'ada@example.com',
  role: 'customer',
};

function setup(): { service: AuthService; http: HttpTestingController } {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });

  return {
    service: TestBed.inject(AuthService),
    http: TestBed.inject(HttpTestingController),
  };
}

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts logged out when no session is stored', () => {
    const { service } = setup();

    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
    expect(service.isAdmin()).toBe(false);
  });

  it('logs in, persists the session, and exposes the user', () => {
    const { service, http } = setup();
    let emitted: AuthUser | undefined;

    service.login('ada@example.com', 'Password123').subscribe((response) => {
      emitted = response.user;
    });

    const request = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'ada@example.com',
      password: 'Password123',
    });

    request.flush({ token: 'token-123', user: USER });

    expect(emitted).toEqual(USER);
    expect(service.currentUser()).toEqual(USER);
    expect(service.isLoggedIn()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(localStorage.getItem('bakery-token')).toBe('token-123');
    http.verify();
  });

  it('registers a new account and stores the returned token', () => {
    const { service, http } = setup();

    service.register('Ada Baker', 'ada@example.com', 'Password123').subscribe();

    const request = http.expectOne(`${environment.apiUrl}/auth/register`);
    request.flush({ token: 'register-token', user: USER });

    expect(localStorage.getItem('bakery-token')).toBe('register-token');
    expect(service.isLoggedIn()).toBe(true);
    http.verify();
  });

  it('restores a stored user and token on creation', () => {
    localStorage.setItem('bakery-token', 'stored-token');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { service } = setup();

    expect(service.currentUser()).toEqual(USER);
    expect(service.isLoggedIn()).toBe(true);
  });

  it('clears malformed stored user data', () => {
    localStorage.setItem('bakery-user', '{not-json');

    const { service } = setup();

    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('bakery-user')).toBeNull();
  });

  it('marks admins correctly', () => {
    localStorage.setItem('bakery-token', 'admin-token');
    localStorage.setItem(
      'bakery-user',
      JSON.stringify({ ...USER, id: 'admin-1', role: 'admin' })
    );

    const { service } = setup();

    expect(service.isAdmin()).toBe(true);
    expect(service.isLoggedIn()).toBe(true);
  });

  it('logs out by clearing storage and the current user', () => {
    localStorage.setItem('bakery-token', 'token-123');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { service } = setup();
    service.logout();

    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('bakery-token')).toBeNull();
    expect(localStorage.getItem('bakery-user')).toBeNull();
  });

  it('refreshes the profile when the stored token is valid', () => {
    localStorage.setItem('bakery-token', 'token-123');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { service, http } = setup();
    service.loadSession();

    const request = http.expectOne(`${environment.apiUrl}/auth/me`);
    request.flush({ user: { ...USER, name: 'Ada Updated' } });

    expect(service.currentUser()?.name).toBe('Ada Updated');
    http.verify();
  });

  it('logs out when session hydration fails', () => {
    localStorage.setItem('bakery-token', 'expired-token');
    localStorage.setItem('bakery-user', JSON.stringify(USER));

    const { service, http } = setup();
    service.loadSession();

    const request = http.expectOne(`${environment.apiUrl}/auth/me`);
    request.flush(
      { message: 'Invalid or expired token' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('bakery-token')).toBeNull();
    http.verify();
  });
});

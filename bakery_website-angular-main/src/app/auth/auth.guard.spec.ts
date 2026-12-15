import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './auth.guard';
import { AuthService } from './auth.service';

type Role = 'guest' | 'customer' | 'admin';

function authMock(role: Role) {
  return {
    isLoggedIn: () => role !== 'guest',
    isAdmin: () => role === 'admin',
    currentUser: () => null,
  };
}

function runGuard(guard: CanActivateFn, role: Role, url = '/account') {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthService, useValue: authMock(role) }],
  });

  const router = TestBed.inject(Router);
  const route = {} as ActivatedRouteSnapshot;
  const state = { url } as RouterStateSnapshot;
  const result = TestBed.runInInjectionContext(() => guard(route, state));

  return { router, result };
}

function serialized(router: Router, result: unknown): string {
  if (result instanceof UrlTree) {
    return router.serializeUrl(result);
  }
  return String(result);
}

describe('authGuard', () => {
  it('redirects guests to login with a returnUrl', () => {
    const { router, result } = runGuard(authGuard, 'guest');

    expect(serialized(router, result)).toBe('/login?returnUrl=%2Faccount');
  });

  it('allows signed-in customers through', () => {
    const { result } = runGuard(authGuard, 'customer');
    expect(result).toBe(true);
  });
});

describe('adminGuard', () => {
  it('redirects guests to login', () => {
    const { router, result } = runGuard(adminGuard, 'guest', '/admin');
    expect(serialized(router, result)).toBe('/login?returnUrl=%2Fadmin');
  });

  it('redirects customers to the home page', () => {
    const { router, result } = runGuard(adminGuard, 'customer', '/admin');
    expect(serialized(router, result)).toBe('/home');
  });

  it('allows admins through', () => {
    const { result } = runGuard(adminGuard, 'admin', '/admin');
    expect(result).toBe(true);
  });
});

describe('guestGuard', () => {
  it('allows guests to view login and register', () => {
    const { result } = runGuard(guestGuard, 'guest', '/login');
    expect(result).toBe(true);
  });

  it('sends signed-in users home', () => {
    const { router, result } = runGuard(guestGuard, 'customer', '/login');
    expect(serialized(router, result)).toBe('/home');
  });
});

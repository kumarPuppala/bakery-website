import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./home/home').then((m) => m.Home),
    title: 'Home | Our Bakery',
  },
  {
    path: 'menu',
    loadComponent: () => import('./menu/menu').then((m) => m.Menu),
    title: 'Menu | Our Bakery',
  },
  {
    path: 'cart',
    loadComponent: () => import('./cart/cart').then((m) => m.Cart),
    title: 'Cart | Our Bakery',
  },
  {
    path: 'about',
    loadComponent: () => import('./about/about').then((m) => m.About),
    title: 'About | Our Bakery',
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact').then((m) => m.Contact),
    title: 'Contact | Our Bakery',
  },
  {
    path: 'account',
    loadComponent: () => import('./account/account').then((m) => m.Account),
    canActivate: [authGuard],
    title: 'My Account | Our Bakery',
  },
  {
    path: 'order-confirmation/:id',
    loadComponent: () =>
      import('./order-confirmation/order-confirmation').then((m) => m.OrderConfirmation),
    canActivate: [authGuard],
    title: 'Order Confirmed | Our Bakery',
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
    title: 'Sign In | Our Bakery',
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register').then((m) => m.Register),
    canActivate: [guestGuard],
    title: 'Create Account | Our Bakery',
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin').then((m) => m.Admin),
    canActivate: [adminGuard],
    title: 'Admin Dashboard | Our Bakery',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
    title: 'Page Not Found | Our Bakery',
  },
];

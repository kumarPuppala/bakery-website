import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <p class="code">404</p>
      <h1>This page has been eaten</h1>
      <p>The page you are looking for does not exist — but our croissants do.</p>
      <a routerLink="/menu" class="home-link">Browse the menu</a>
    </section>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding: 4rem 1rem;
    }

    .code {
      margin: 0;
      font-size: 5rem;
      font-weight: 800;
      color: #f4c2c9;
      line-height: 1;
    }

    h1 {
      margin: 0.5rem 0;
      color: #8b4513;
    }

    p {
      color: #6b4f3a;
    }

    .home-link {
      display: inline-block;
      margin-top: 1rem;
      padding: 0.75rem 1.5rem;
      border-radius: 999px;
      background: #8b4513;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
    }

    .home-link:hover {
      background: #a0522d;
    }
  `,
})
export class NotFound {}

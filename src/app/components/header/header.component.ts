import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive,
    MatButtonModule, MatBadgeModule,
    MatIconModule, MatToolbarModule
  ],
  template: `
    <mat-toolbar class="app-toolbar">
      <div class="toolbar-inner container">

        <!-- Logo -->
        <a class="logo" routerLink="/products">
          <mat-icon class="logo-icon">shopping_bag</mat-icon>
          <span class="logo-text">Quick<span class="logo-accent">Shop</span></span>
        </a>

        <!-- Nav Links -->
        <nav class="nav-links">
          <a
            mat-button
            routerLink="/products"
            routerLinkActive="active-link"
            class="nav-link"
          >
            <mat-icon>grid_view</mat-icon>
            Products
          </a>

          <a
            mat-button
            routerLink="/cart"
            routerLinkActive="active-link"
            class="nav-link cart-link"
          >
            <span
              [matBadge]="cartService.totalItems()"
              [matBadgeHidden]="cartService.isEmpty()"
              matBadgeColor="warn"
              matBadgeSize="small"
              matBadgeOverlap="true"
            >
              <mat-icon>shopping_cart</mat-icon>
            </span>
            Cart
          </a>
        </nav>

      </div>
    </mat-toolbar>
  `,
  styles: [`
    .app-toolbar {
      background: var(--primary);
      color: #fff;
      position: sticky;
      top: 0;
      z-index: 1000;
      padding: 0;
      box-shadow: 0 2px 12px rgba(26,26,46,0.3);
    }

    .toolbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      height: 64px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: #fff;
      cursor: pointer;
    }

    .logo-icon {
      color: var(--accent);
      font-size: 26px;
    }

    .logo-text {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .logo-accent {
      color: var(--accent);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .nav-link {
      color: rgba(255,255,255,0.8) !important;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.88rem !important;
      font-weight: 500 !important;
      border-radius: 8px !important;
      transition: all 0.2s ease;
    }

    .nav-link:hover {
      color: #fff !important;
      background: rgba(255,255,255,0.1) !important;
    }

    .nav-link.active-link {
      color: var(--gold) !important;
      background: rgba(240,165,0,0.12) !important;
    }

    .cart-link ::ng-deep .mat-badge-content {
      background: var(--accent) !important;
      font-weight: 700;
    }

    @media (max-width: 480px) {
      .logo-text { font-size: 1.1rem; }
      .nav-link span:not(.mat-icon) { display: none; }
    }
  `]
})
export class HeaderComponent {
  cartService = inject(CartService);
}

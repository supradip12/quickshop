import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { CurrencyPipe, DecimalPipe } from '@angular/common';

import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { CartItem } from '../../models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule, MatIconModule, MatCardModule,
    MatDividerModule, MatTableModule,
    CurrencyPipe, DecimalPipe,
    EmptyStateComponent
  ],
  template: `
    <div class="container page-enter">

      <div class="page-header">
        <h1 class="page-title">Shopping Cart</h1>
        @if (!cartSvc.isEmpty()) {
          <p class="page-subtitle">
            {{ cartSvc.totalItems() }} item{{ cartSvc.totalItems() === 1 ? '' : 's' }} in your cart
          </p>
        }
      </div>

      <!-- Empty Cart -->
      @if (cartSvc.isEmpty()) {
        <app-empty-state
          icon="shopping_cart"
          title="Your cart is empty"
          description="Browse our products and add some items to get started."
          actionLabel="Browse Products"
          actionRoute="/products"
          actionIcon="grid_view"
        />
      } @else {

        <div class="cart-layout">

          <!-- Cart Items -->
          <section class="items-section">
            <div class="items-list">
              @for (item of cartSvc.items(); track item.product.id) {
                <div class="cart-item mat-elevation-z1">

                  <!-- Image -->
                  <div class="item-image">
                    <img
                      [src]="item.product.image"
                      [alt]="item.product.title"
                      (error)="onImageError($event)"
                    />
                  </div>

                  <!-- Info -->
                  <div class="item-info">
                    <a
                      class="item-name"
                      [routerLink]="['/products', item.product.id]"
                    >{{ item.product.title }}</a>
                    <span class="item-meta">
                      {{ item.product.brand }} ·
                      {{ item.product.category }}
                    </span>
                    <span class="item-unit-price">
                      {{ effectivePrice(item) | currency }} each
                    </span>
                  </div>

                  <!-- Qty controls -->
                  <div class="qty-controls">
                    <button
                      mat-icon-button
                      class="qty-btn"
                      (click)="cartSvc.updateQuantity(item.product.id, -1)"
                      [disabled]="item.quantity <= 1"
                    >
                      <mat-icon>remove</mat-icon>
                    </button>
                    <span class="qty-display">{{ item.quantity }}</span>
                    <button
                      mat-icon-button
                      class="qty-btn"
                      (click)="cartSvc.updateQuantity(item.product.id, +1)"
                    >
                      <mat-icon>add</mat-icon>
                    </button>
                  </div>

                  <!-- Line total -->
                  <div class="item-total">
                    {{ lineTotal(item) | currency }}
                  </div>

                  <!-- Remove -->
                  <button
                    mat-icon-button
                    class="remove-btn"
                    (click)="cartSvc.removeFromCart(item.product.id)"
                    title="Remove item"
                  >
                    <mat-icon>delete_outline</mat-icon>
                  </button>

                </div>
              }
            </div>

            <!-- Clear cart -->
            <div class="cart-actions">
              <button mat-stroked-button class="clear-btn" (click)="cartSvc.clearCart()">
                <mat-icon>remove_shopping_cart</mat-icon>
                Clear Cart
              </button>
              <a mat-button routerLink="/products">
                <mat-icon>arrow_back</mat-icon>
                Continue Shopping
              </a>
            </div>
          </section>

          <!-- Order Summary -->
          <aside class="summary-card mat-elevation-z2">
            <h2 class="summary-title">Order Summary</h2>
            <mat-divider />

            <div class="summary-lines">
              <div class="summary-row">
                <span>Subtotal ({{ cartSvc.totalItems() }} items)</span>
                <span>{{ cartSvc.subtotal() | currency }}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span>
                <span class="free-tag">FREE</span>
              </div>
              <div class="summary-row">
                <span>Tax (8%)</span>
                <span>{{ cartSvc.tax() | currency }}</span>
              </div>
            </div>

            <mat-divider />

            <div class="total-row">
              <span>Total</span>
              <span class="total-amount">{{ cartSvc.total() | currency }}</span>
            </div>

            <a
              mat-raised-button
              routerLink="/checkout"
              class="checkout-btn"
            >
              <mat-icon>payment</mat-icon>
              Proceed to Checkout
            </a>

            <p class="secure-note">
              <mat-icon inline>lock</mat-icon>
              Secure checkout — SSL encrypted
            </p>
          </aside>

        </div>
      }

    </div>
  `,
  styles: [`
    .page-header {
      padding: 2.5rem 0 1.5rem;
    }

    .page-title {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      font-weight: 700;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-top: 4px;
    }

    .cart-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 2rem;
      padding-bottom: 3rem;
      align-items: start;
    }

    /* ── Items ── */
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .cart-item {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--surface);
      border-radius: var(--radius);
      padding: 16px;
      border: 1px solid var(--border);
      transition: box-shadow var(--transition);
    }

    .cart-item:hover { box-shadow: var(--shadow-md) !important; }

    .item-image {
      width: 84px;
      height: 84px;
      flex-shrink: 0;
      background: var(--surface-2);
      border-radius: var(--radius-sm);
      overflow: hidden;
      border: 1px solid var(--border);
    }

    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 6px;
    }

    .item-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .item-name {
      font-weight: 600;
      font-size: 0.92rem;
      color: var(--text-primary);
      text-decoration: none;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .item-name:hover { color: var(--accent); }

    .item-meta {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .item-unit-price {
      font-size: 0.8rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    /* Qty controls */
    .qty-controls {
      display: flex;
      align-items: center;
      gap: 4px;
      background: var(--surface-2);
      border: 1.5px solid var(--border);
      border-radius: 30px;
      padding: 2px;
    }

    .qty-btn {
      width: 30px !important;
      height: 30px !important;
      color: var(--text-primary) !important;
    }

    .qty-btn:hover:not(:disabled) {
      color: var(--accent) !important;
    }

    .qty-display {
      font-weight: 700;
      font-size: 0.9rem;
      min-width: 28px;
      text-align: center;
    }

    .item-total {
      font-weight: 700;
      font-size: 1rem;
      min-width: 72px;
      text-align: right;
    }

    .remove-btn {
      color: var(--text-muted) !important;
      transition: color var(--transition) !important;
    }

    .remove-btn:hover {
      color: var(--accent) !important;
      background: #fee2e2 !important;
    }

    .cart-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 16px;
    }

    .clear-btn {
      color: var(--text-secondary) !important;
      border-color: var(--border) !important;
      border-radius: var(--radius-sm) !important;
      gap: 6px;
    }

    /* ── Summary ── */
    .summary-card {
      background: var(--surface);
      border-radius: var(--radius-lg);
      padding: 24px;
      border: 1px solid var(--border);
      position: sticky;
      top: 84px;
    }

    .summary-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .summary-lines {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 14px 0;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .free-tag {
      color: #16a34a;
      font-weight: 700;
      font-size: 0.85rem;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 16px 0;
      font-weight: 700;
      font-size: 1.05rem;
    }

    .total-amount {
      font-size: 1.4rem;
      color: var(--text-primary);
    }

    .checkout-btn {
      width: 100% !important;
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      height: 48px !important;
      font-weight: 700 !important;
      font-size: 0.95rem !important;
      gap: 8px;
      margin-top: 4px !important;
      transition: all var(--transition) !important;
    }

    .checkout-btn:hover {
      background: var(--accent-hover) !important;
      transform: translateY(-2px);
      box-shadow: var(--shadow-md) !important;
    }

    .secure-note {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 10px;
      text-align: center;
    }

    @media (max-width: 900px) {
      .cart-layout { grid-template-columns: 1fr; }
      .summary-card { position: static; }
    }

    @media (max-width: 600px) {
      .cart-item { flex-wrap: wrap; gap: 12px; }
      .item-image { width: 64px; height: 64px; }
      .item-total { flex-basis: 100%; text-align: left; }
    }
  `]
})
export class CartComponent {
  cartSvc    = inject(CartService);
  productSvc = inject(ProductService);

  effectivePrice(item: CartItem): number {
    return this.productSvc.getDiscountedPrice(item.product);
  }

  lineTotal(item: CartItem): number {
    return parseFloat((this.effectivePrice(item) * item.quantity).toFixed(2));
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src =
      'https://placehold.co/84x84/f8f7f4/9b9bab?text=?';
  }
}

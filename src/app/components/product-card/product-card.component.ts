import { Component, Input, Output, EventEmitter, inject, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CurrencyPipe, DecimalPipe, NgClass } from '@angular/common';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    RouterLink, MatCardModule, MatButtonModule,
    MatIconModule, MatChipsModule, MatTooltipModule,
    CurrencyPipe, DecimalPipe, NgClass
  ],
  template: `
    <mat-card class="product-card" [class.in-cart]="inCart()">

      <!-- Image -->
      <a [routerLink]="['/products', product.id]" class="card-image-link">
        <div class="card-image-wrap">
          <img
            [src]="product.image"
            [alt]="product.title"
            class="card-image"
            loading="lazy"
            (error)="onImageError($event)"
          />
          <!-- Category chip -->
          <span class="category-tag">{{ product.category }}</span>
          <!-- Rating badge -->
          <span class="rating-tag">
            <mat-icon inline>star</mat-icon>
            {{ product.rating | number:'1.1-1' }}
          </span>
          <!-- Low stock warning -->
          @if (product.availabilityStatus === 'Low Stock') {
            <span class="low-stock-tag">Low Stock</span>
          }
        </div>
      </a>

      <mat-card-content class="card-content">
        <!-- Source badge -->
        <span class="source-badge" [class.fakesource]="product.source === 'FakeStore'">
          {{ product.source }}
        </span>

        <!-- Title -->
        <a [routerLink]="['/products', product.id]" class="product-title">
          {{ product.title }}
        </a>

        <!-- Brand -->
        <div class="product-brand">{{ product.brand }}</div>

        <!-- Price row -->
        <div class="price-row">
          <div class="price-block">
            <span class="price-current">
              {{ discountedPrice() | currency }}
            </span>
            @if (product.discountPercentage > 0) {
              <span class="price-original">{{ product.price | currency }}</span>
              <span class="discount-badge">-{{ product.discountPercentage | number:'1.0-0' }}%</span>
            }
          </div>
        </div>

        <!-- Add to cart -->
        <button
          mat-raised-button
          class="add-btn"
          [class.added]="inCart()"
          (click)="onAddToCart()"
          [matTooltip]="inCart() ? 'In cart — click to add more' : 'Add to cart'"
        >
          <mat-icon>{{ inCart() ? 'check_circle' : 'add_shopping_cart' }}</mat-icon>
          {{ inCart() ? 'In Cart (' + cartQty() + ')' : 'Add to Cart' }}
        </button>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .product-card {
      display: flex;
      flex-direction: column;
      border-radius: var(--radius) !important;
      border: 1.5px solid var(--border) !important;
      box-shadow: var(--shadow-sm) !important;
      overflow: hidden;
      transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
      cursor: pointer;
      height: 100%;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-md) !important;
    }

    .product-card.in-cart {
      border-color: rgba(34,197,94,0.4) !important;
    }

    .card-image-link { text-decoration: none; }

    .card-image-wrap {
      position: relative;
      aspect-ratio: 1;
      background: var(--surface-2);
      overflow: hidden;
    }

    .card-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 16px;
      transition: transform 0.5s ease;
    }

    .product-card:hover .card-image { transform: scale(1.06); }

    .category-tag {
      position: absolute;
      top: 10px; left: 10px;
      background: var(--primary);
      color: #fff;
      font-size: 0.65rem;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .rating-tag {
      position: absolute;
      top: 10px; right: 10px;
      background: var(--gold);
      color: var(--primary);
      font-size: 0.73rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .low-stock-tag {
      position: absolute;
      bottom: 10px; left: 10px;
      background: #fef3c7;
      color: #d97706;
      font-size: 0.65rem;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 20px;
    }

    .card-content {
      padding: 14px 16px 16px !important;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }

    .source-badge {
      display: inline-block;
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--accent);
      background: #fee2e2;
      padding: 2px 8px;
      border-radius: 20px;
      width: fit-content;
    }

    .source-badge.fakesource {
      color: #2563eb;
      background: #dbeafe;
    }

    .product-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
      text-decoration: none;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-title:hover { color: var(--accent); }

    .product-brand {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .price-row { margin-top: auto; padding-top: 8px; }

    .price-block { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

    .price-current {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .price-original {
      font-size: 0.78rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }

    .discount-badge {
      font-size: 0.68rem;
      font-weight: 700;
      color: #dc2626;
      background: #fee2e2;
      padding: 2px 7px;
      border-radius: 20px;
    }

    .add-btn {
      width: 100% !important;
      margin-top: 10px !important;
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      font-size: 0.82rem !important;
      font-weight: 600 !important;
      gap: 6px;
      transition: all var(--transition) !important;
    }

    .add-btn:hover {
      background: var(--accent-hover) !important;
      transform: scale(1.02);
    }

    .add-btn.added {
      background: #16a34a !important;
    }

    .add-btn mat-icon { font-size: 18px !important; }
  `]
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private cartService   = inject(CartService);
  private productService = inject(ProductService);

  inCart   = computed(() => this.cartService.isInCart(this.product.id));
  cartQty  = computed(() => this.cartService.getQuantity(this.product.id));
  discountedPrice = computed(() => this.productService.getDiscountedPrice(this.product));

  onAddToCart(): void {
    this.cartService.addToCart(this.product);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src =
      'https://placehold.co/200x200/f8f7f4/9b9bab?text=No+Image';
  }
}

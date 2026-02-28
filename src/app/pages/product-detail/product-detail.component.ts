import { Component, inject, computed, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CurrencyPipe, DecimalPipe, NgClass, TitleCasePipe } from '@angular/common';

import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule, MatIconModule, MatCardModule,
    MatChipsModule, MatDividerModule,
    CurrencyPipe, DecimalPipe, NgClass, TitleCasePipe,
    EmptyStateComponent
  ],
  template: `
    <div class="container page-enter">

      <!-- Back button -->
      <a mat-button routerLink="/products" class="back-btn">
        <mat-icon>arrow_back</mat-icon>
        Back to Products
      </a>

      @if (!product) {
        <app-empty-state
          icon="inventory_2"
          title="Product not found"
          description="The product you're looking for doesn't exist."
          actionLabel="Browse Products"
          actionRoute="/products"
          actionIcon="grid_view"
        />
      } @else {

        <div class="detail-layout">

          <!-- Left: Image -->
          <div class="image-panel mat-elevation-z2">
            <img
              [src]="product.image"
              [alt]="product.title"
              class="detail-image"
              (error)="onImageError($event)"
            />
            <!-- Source badge overlay -->
            <span class="source-overlay" [class.fake]="product.source === 'FakeStore'">
              {{ product.source }}
            </span>
          </div>

          <!-- Right: Info -->
          <div class="info-panel">

            <div class="category-row">
              <span class="category-chip">{{ product.category | titlecase }}</span>
              <span class="availability-chip"
                [class.low]="product.availabilityStatus === 'Low Stock'"
                [class.out]="product.availabilityStatus === 'Out of Stock'"
              >
                <mat-icon inline>
                  {{ product.availabilityStatus === 'In Stock' ? 'check_circle' : 'warning' }}
                </mat-icon>
                {{ product.availabilityStatus }} · {{ product.stock }} left
              </span>
            </div>

            <h1 class="detail-title">{{ product.title }}</h1>
            <p class="detail-brand">by <strong>{{ product.brand }}</strong></p>

            <!-- Rating -->
            <div class="rating-row">
              <div class="stars">
                @for (star of getStars(product.rating); track $index) {
                  <mat-icon class="star" [class.filled]="star === 'full'" [class.half]="star === 'half'">
                    {{ star === 'full' ? 'star' : star === 'half' ? 'star_half' : 'star_border' }}
                  </mat-icon>
                }
              </div>
              <span class="rating-score">{{ product.rating | number:'1.2-2' }}</span>
              <span class="review-count">({{ product.reviews.length }} reviews)</span>
            </div>

            <!-- Price -->
            <div class="price-row">
              <span class="price-main">{{ discountedPrice() | currency }}</span>
              @if (product.discountPercentage > 0) {
                <span class="price-orig">{{ product.price | currency }}</span>
                <span class="discount-tag">-{{ product.discountPercentage | number:'1.0-0' }}% OFF</span>
              }
            </div>

            <!-- Description -->
            <p class="detail-desc">{{ product.description }}</p>

            <!-- Meta grid -->
            <div class="meta-grid">
              <div class="meta-item">
                <span class="meta-label">Warranty</span>
                <span class="meta-value">{{ product.warrantyInformation }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Shipping</span>
                <span class="meta-value">{{ product.shippingInformation }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="action-row">
              <button
                mat-raised-button
                class="cart-btn"
                [class.in-cart]="inCart()"
                (click)="addToCart()"
              >
                <mat-icon>{{ inCart() ? 'check_circle' : 'add_shopping_cart' }}</mat-icon>
                {{ inCart() ? 'Added to Cart (' + cartQty() + ')' : 'Add to Cart' }}
              </button>

              <a mat-stroked-button routerLink="/cart" class="view-cart-btn">
                <mat-icon>shopping_cart</mat-icon>
                View Cart
              </a>
            </div>

          </div>
        </div>

        <!-- Reviews Section -->
        @if (product.reviews.length > 0) {
          <section class="reviews-section">
            <h2 class="section-title">Customer Reviews</h2>
            <div class="reviews-grid">
              @for (review of product.reviews; track $index) {
                <mat-card class="review-card">
                  <mat-card-content>
                    <div class="review-header">
                      <span class="reviewer-name">{{ review.reviewerName }}</span>
                      <div class="review-stars">
                        @for (star of getStars(review.rating); track $index) {
                          <mat-icon class="star sm" [class.filled]="star === 'full'">
                            {{ star === 'full' ? 'star' : 'star_border' }}
                          </mat-icon>
                        }
                      </div>
                    </div>
                    <p class="review-comment">"{{ review.comment }}"</p>
                  </mat-card-content>
                </mat-card>
              }
            </div>
          </section>
        }

      }
    </div>
  `,
  styles: [`
    .back-btn {
      margin: 1.5rem 0 0.5rem;
      color: var(--text-secondary) !important;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .back-btn:hover { color: var(--accent) !important; }

    .detail-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
      padding: 1rem 0 3rem;
    }

    .image-panel {
      position: relative;
      aspect-ratio: 1;
      border-radius: var(--radius-lg);
      overflow: hidden;
      background: var(--surface-2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .detail-image {
      width: 75%;
      height: 75%;
      object-fit: contain;
    }

    .source-overlay {
      position: absolute;
      top: 14px; right: 14px;
      background: var(--accent);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      padding: 4px 10px;
      border-radius: 20px;
    }

    .source-overlay.fake {
      background: #2563eb;
    }

    .info-panel {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 8px 0;
    }

    .category-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .category-chip {
      background: var(--surface-3);
      color: var(--text-secondary);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 4px 12px;
      border-radius: 20px;
    }

    .availability-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 20px;
      background: #dcfce7;
      color: #16a34a;
    }

    .availability-chip.low { background: #fef3c7; color: #d97706; }
    .availability-chip.out { background: #fee2e2; color: #dc2626; }

    .detail-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.9rem;
      font-weight: 700;
      line-height: 1.25;
      margin: 0;
    }

    .detail-brand {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin: 0;
    }

    .rating-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .stars { display: flex; gap: 2px; }

    .star { color: #e2e2e8; font-size: 20px !important; }
    .star.filled { color: var(--gold); }
    .star.half { color: var(--gold); }
    .star.sm { font-size: 16px !important; }

    .rating-score {
      font-weight: 700;
      font-size: 0.9rem;
    }

    .review-count {
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .price-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .price-main {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .price-orig {
      font-size: 1rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }

    .discount-tag {
      background: #fee2e2;
      color: #dc2626;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
    }

    .detail-desc {
      color: var(--text-secondary);
      line-height: 1.75;
      font-size: 0.95rem;
      margin: 0;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .meta-item {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .meta-label {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--text-muted);
      font-weight: 600;
    }

    .meta-value {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .action-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .cart-btn {
      flex: 1;
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      height: 48px;
      font-weight: 600 !important;
      gap: 6px;
      transition: all var(--transition) !important;
    }

    .cart-btn.in-cart { background: #16a34a !important; }

    .view-cart-btn {
      border-color: var(--border) !important;
      color: var(--text-primary) !important;
      height: 48px;
      border-radius: var(--radius-sm) !important;
      gap: 6px;
    }

    /* Reviews */
    .reviews-section {
      padding: 2rem 0 3rem;
      border-top: 1px solid var(--border);
    }

    .section-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: 1.25rem;
    }

    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }

    .review-card {
      border-radius: var(--radius) !important;
      border: 1px solid var(--border) !important;
      box-shadow: var(--shadow-sm) !important;
    }

    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .reviewer-name {
      font-weight: 600;
      font-size: 0.88rem;
    }

    .review-stars { display: flex; gap: 1px; }

    .review-comment {
      color: var(--text-secondary);
      font-size: 0.85rem;
      line-height: 1.55;
      font-style: italic;
      margin: 0;
    }

    @media (max-width: 768px) {
      .detail-layout { grid-template-columns: 1fr; gap: 1.5rem; }
      .detail-title { font-size: 1.5rem; }
      .price-main { font-size: 1.6rem; }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private route      = inject(ActivatedRoute);
  private router     = inject(Router);
  private productSvc = inject(ProductService);
  private cartSvc    = inject(CartService);
  private snackBar   = inject(MatSnackBar);

  product: Product | undefined;

  inCart  = computed(() => this.product ? this.cartSvc.isInCart(this.product.id) : false);
  cartQty = computed(() => this.product ? this.cartSvc.getQuantity(this.product.id) : 0);
  discountedPrice = computed(() =>
    this.product ? this.productSvc.getDiscountedPrice(this.product) : 0
  );

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/products']); return; }

    // Wait for products to be loaded (if coming directly to URL)
    if (this.productSvc.loadState() === 'idle') {
      this.productSvc.loadProducts();
    }

    // Retry lookup after short tick to allow signals to propagate
    this.product = this.productSvc.getProductById(id);

    if (!this.product && this.productSvc.loadState() !== 'loading') {
      // Try again after products load
      const check = setInterval(() => {
        this.product = this.productSvc.getProductById(id);
        if (this.product || this.productSvc.loadState() === 'success') {
          clearInterval(check);
        }
      }, 200);
    }
  }

  addToCart(): void {
    if (!this.product) return;
    this.cartSvc.addToCart(this.product);
    this.snackBar.open(
      `✓ "${this.product.title.substring(0, 25)}…" added to cart`,
      'View Cart',
      { duration: 3000 }
    ).onAction().subscribe(() => this.router.navigate(['/cart']));
  }

  getStars(rating: number): string[] {
    const stars: string[] = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) stars.push('full');
      else if (rating >= i - 0.5) stars.push('half');
      else stars.push('empty');
    }
    return stars;
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src =
      'https://placehold.co/400x400/f8f7f4/9b9bab?text=No+Image';
  }
}

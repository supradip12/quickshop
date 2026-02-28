import {
  Component, inject, OnInit, OnDestroy, signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { DecimalPipe } from '@angular/common';

import { ProductService, SortOption } from '../../services/product.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatIconModule, MatButtonModule, MatChipsModule, MatCardModule,
    DecimalPipe,
    ProductCardComponent, LoadingSpinnerComponent, EmptyStateComponent
  ],
  template: `
    <div class="container page-enter">

      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-title">All Products</h1>
        @if (productSvc.loadState() === 'success') {
          <p class="page-subtitle">
            {{ productSvc.allProducts().length }} products from DummyJSON &amp; FakeStore APIs
          </p>
        }
      </div>

      <!-- ── LOADING ── -->
      @if (productSvc.loadState() === 'loading') {
        <app-loading-spinner
          [progress]="loadProgress()"
          title="Fetching products from API…"
          subtitle="Simulating real API call with 5s delay"
        />
      }

      <!-- ── ERROR ── -->
      @if (productSvc.loadState() === 'error') {
        <div class="error-card">
          <mat-icon class="error-icon">wifi_off</mat-icon>
          <h3>Failed to load products</h3>
          <p>Unable to reach the API endpoint. Please try again.</p>
          <button mat-raised-button (click)="retry()" class="retry-btn">
            <mat-icon>refresh</mat-icon> Retry
          </button>
        </div>
      }

      <!-- ── SUCCESS CONTENT ── -->
      @if (productSvc.loadState() === 'success') {

        <!-- Filters Bar -->
        <div class="filters-bar mat-elevation-z1">

          <!-- Search -->
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search products</mat-label>
            <input
              matInput
              type="text"
              placeholder="Name, brand…"
              [ngModel]="productSvc.searchQuery()"
              (ngModelChange)="productSvc.searchQuery.set($event)"
            />
            <mat-icon matPrefix>search</mat-icon>
            @if (productSvc.searchQuery()) {
              <button mat-icon-button matSuffix (click)="productSvc.searchQuery.set('')">
                <mat-icon>close</mat-icon>
              </button>
            }
          </mat-form-field>

          <!-- Category Filter -->
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Category</mat-label>
            <mat-select
              [ngModel]="productSvc.selectedCat()"
              (ngModelChange)="productSvc.selectedCat.set($event)"
            >
              <mat-option value="">All Categories</mat-option>
              @for (cat of productSvc.categories(); track cat) {
                <mat-option [value]="cat">
                  {{ cat | titlecase }}
                </mat-option>
              }
            </mat-select>
          </mat-form-field>

          <!-- Sort -->
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Sort by</mat-label>
            <mat-select
              [ngModel]="productSvc.sortOption()"
              (ngModelChange)="productSvc.sortOption.set($event)"
            >
              <mat-option value="">Default</mat-option>
              <mat-option value="price-asc">Price: Low → High</mat-option>
              <mat-option value="price-desc">Price: High → Low</mat-option>
              <mat-option value="name-asc">Name: A → Z</mat-option>
              <mat-option value="rating-desc">Top Rated</mat-option>
            </mat-select>
          </mat-form-field>

          <!-- Price Range -->
          <mat-form-field appearance="outline" class="price-field">
            <mat-label>Min Price ($)</mat-label>
            <input
              matInput
              type="number"
              min="0"
              [ngModel]="productSvc.minPrice()"
              (ngModelChange)="productSvc.minPrice.set(+$event || 0)"
            />
            <mat-icon matPrefix>attach_money</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="price-field">
            <mat-label>Max Price ($)</mat-label>
            <input
              matInput
              type="number"
              min="0"
              placeholder="Any"
              [ngModel]="productSvc.maxPrice() === 99999 ? null : productSvc.maxPrice()"
              (ngModelChange)="productSvc.maxPrice.set(+$event || 99999)"
            />
            <mat-icon matPrefix>attach_money</mat-icon>
          </mat-form-field>

          <!-- Reset filters -->
          <button mat-stroked-button class="reset-btn" (click)="resetFilters()">
            <mat-icon>filter_alt_off</mat-icon>
            Reset
          </button>

        </div>

        <!-- Products count + active filters -->
        <div class="results-bar">
          <span class="count-text">
            Showing <strong>{{ productSvc.productCount() }}</strong> products
          </span>
          @if (hasActiveFilters()) {
            <span class="active-filters">Filters active</span>
          }
        </div>

        <!-- Products Grid -->
        @if (productSvc.productCount() > 0) {
          <div class="products-grid">
            @for (product of productSvc.filteredProducts(); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        } @else {
          <app-empty-state
            icon="search_off"
            title="No products found"
            description="Try adjusting your search or removing some filters."
            actionLabel="Clear Filters"
            actionIcon="filter_alt_off"
            (action)="resetFilters()"
          />
        }

      }
    </div>
  `,
  styles: [`
    .page-header {
      padding: 2.5rem 0 0;
    }

    .page-title {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-top: 4px;
      margin-bottom: 1.5rem;
    }

    .filters-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: flex-start;
      background: var(--surface);
      padding: 16px 20px;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      margin: 1.5rem 0 1rem;
    }

    .search-field {
      flex: 2;
      min-width: 220px;
    }

    .filter-field {
      flex: 1;
      min-width: 160px;
    }

    .price-field {
      width: 140px;
    }

    .reset-btn {
      align-self: center;
      border-color: var(--border) !important;
      color: var(--text-secondary) !important;
      height: 56px;
      border-radius: var(--radius-sm) !important;
    }

    .results-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 1.25rem;
    }

    .count-text {
      font-size: 0.88rem;
      color: var(--text-secondary);
    }

    .count-text strong {
      color: var(--accent);
      font-size: 1rem;
    }

    .active-filters {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
      background: #fee2e2;
      padding: 3px 10px;
      border-radius: 20px;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 20px;
      padding-bottom: 3rem;
    }

    /* Error state */
    .error-card {
      text-align: center;
      padding: 3rem 2rem;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: var(--radius-lg);
      margin: 2rem 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .error-icon {
      font-size: 48px !important;
      width: 48px !important;
      height: 48px !important;
      color: #ef4444;
    }

    .error-card h3 { color: #dc2626; margin: 0; }
    .error-card p { color: #b91c1c; font-size: 0.88rem; margin: 0; }

    .retry-btn {
      background: var(--accent) !important;
      color: #fff !important;
      margin-top: 8px;
      border-radius: var(--radius-sm) !important;
      gap: 6px;
    }

    @media (max-width: 640px) {
      .products-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
      .price-field { width: 120px; }
    }
  `]
})
export class ProductListComponent implements OnInit, OnDestroy {
  productSvc = inject(ProductService);

  loadProgress = signal(0);
  private progressInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (this.productSvc.loadState() === 'idle') {
      this.startProgressSimulation();
      this.productSvc.loadProducts();
    }
  }

  ngOnDestroy(): void {
    this.clearProgressInterval();
  }

  /** Fake 5-second progress bar animation */
  private startProgressSimulation(): void {
    const duration = 5000;
    const interval = 100;
    const step = (interval / duration) * 100;
    this.loadProgress.set(0);

    this.progressInterval = setInterval(() => {
      this.loadProgress.update(v => {
        const next = v + step;
        if (next >= 99) {
          this.clearProgressInterval();
          return 99;
        }
        return next;
      });

      if (this.productSvc.loadState() === 'success') {
        this.loadProgress.set(100);
        this.clearProgressInterval();
      }
    }, interval);
  }

  private clearProgressInterval(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  retry(): void {
    this.startProgressSimulation();
    this.productSvc.loadState.set('idle');
    this.productSvc.loadProducts();
  }

  resetFilters(): void {
    this.productSvc.searchQuery.set('');
    this.productSvc.selectedCat.set('');
    this.productSvc.sortOption.set('');
    this.productSvc.minPrice.set(0);
    this.productSvc.maxPrice.set(99999);
  }

  hasActiveFilters(): boolean {
    return !!(
      this.productSvc.searchQuery() ||
      this.productSvc.selectedCat() ||
      this.productSvc.sortOption() ||
      this.productSvc.minPrice() > 0 ||
      this.productSvc.maxPrice() < 99999
    );
  }
}

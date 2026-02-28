import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Product } from '../models/product.model';
import { delay, catchError, of } from 'rxjs';

export type SortOption = '' | 'price-asc' | 'price-desc' | 'name-asc' | 'rating-desc';
export type LoadState = 'idle' | 'loading' | 'success' | 'error';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);

  // ── Raw state signals ──────────────────────────────────────────
  readonly allProducts  = signal<Product[]>([]);
  readonly loadState    = signal<LoadState>('idle');

  // ── Filter signals ─────────────────────────────────────────────
  readonly searchQuery  = signal<string>('');
  readonly selectedCat  = signal<string>('');
  readonly sortOption   = signal<SortOption>('');
  readonly minPrice     = signal<number>(0);
  readonly maxPrice     = signal<number>(99999);

  // ── Computed: unique categories ────────────────────────────────
  readonly categories = computed(() =>
    [...new Set(this.allProducts().map(p => p.category))].sort()
  );

  // ── Computed: filtered + sorted list ──────────────────────────
  readonly filteredProducts = computed(() => {
    const q   = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCat();
    const min = this.minPrice();
    const max = this.maxPrice();

    let list = this.allProducts().filter(p => {
      const matchSearch = !q ||
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      const matchCat   = !cat || p.category === cat;
      const matchPrice = p.price >= min && (max === 99999 || p.price <= max);
      return matchSearch && matchCat && matchPrice;
    });

    switch (this.sortOption()) {
      case 'price-asc':   list = [...list].sort((a, b) => a.price - b.price); break;
      case 'price-desc':  list = [...list].sort((a, b) => b.price - a.price); break;
      case 'name-asc':    list = [...list].sort((a, b) => a.title.localeCompare(b.title)); break;
      case 'rating-desc': list = [...list].sort((a, b) => b.rating - a.rating); break;
    }
    return list;
  });

  readonly productCount = computed(() => this.filteredProducts().length);

  // ── Fake API call (5 second delay simulating real API) ─────────
  loadProducts(): void {
    this.loadState.set('loading');

    this.http
      .get<Product[]>('assets/products.json')
      .pipe(
        delay(5000),                          // ← 5s fake network latency
        catchError(() => {
          this.loadState.set('error');
          return of([]);
        })
      )
      .subscribe(products => {
        if (products.length > 0) {
          this.allProducts.set(products);
          this.loadState.set('success');
        }
        // error case already handled in catchError
      });
  }

  // ── Get single product by id ───────────────────────────────────
  getProductById(id: string): Product | undefined {
    return this.allProducts().find(p => p.id === id);
  }

  // ── Helpers ────────────────────────────────────────────────────
  getDiscountedPrice(product: Product): number {
    if (product.discountPercentage > 0) {
      return parseFloat((product.price * (1 - product.discountPercentage / 100)).toFixed(2));
    }
    return product.price;
  }
}

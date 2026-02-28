import { Injectable, signal, computed, effect } from '@angular/core';
import { CartItem, Product } from '../models/product.model';

const CART_KEY = 'qs_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  // ── Core cart signal (source of truth) ────────────────────────
  readonly items = signal<CartItem[]>(this.loadFromStorage());

  // ── Computed signals ──────────────────────────────────────────
  readonly totalItems = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => {
      const price = this.getEffectivePrice(item.product);
      return sum + price * item.quantity;
    }, 0)
  );

  readonly tax = computed(() => parseFloat((this.subtotal() * 0.08).toFixed(2)));

  readonly total = computed(() =>
    parseFloat((this.subtotal() + this.tax()).toFixed(2))
  );

  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    // ── Effect: persist cart to localStorage on every change ─────
    effect(() => {
      localStorage.setItem(CART_KEY, JSON.stringify(this.items()));
    });
  }

  // ── Add product (or increment qty) ────────────────────────────
  addToCart(product: Product): void {
    const current = this.items();
    const existingIndex = current.findIndex(i => i.product.id === product.id);

    if (existingIndex >= 0) {
      const updated = [...current];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + 1
      };
      this.items.set(updated);
    } else {
      this.items.set([...current, { product, quantity: 1 }]);
    }
  }

  // ── Remove product from cart ───────────────────────────────────
  removeFromCart(productId: string): void {
    this.items.update(items => items.filter(i => i.product.id !== productId));
  }

  // ── Update quantity ────────────────────────────────────────────
  updateQuantity(productId: string, delta: number): void {
    this.items.update(items =>
      items
        .map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  // ── Set quantity directly ──────────────────────────────────────
  setQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    this.items.update(items =>
      items.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }

  // ── Check if product is in cart ────────────────────────────────
  isInCart(productId: string): boolean {
    return this.items().some(i => i.product.id === productId);
  }

  // ── Get quantity of product in cart ───────────────────────────
  getQuantity(productId: string): number {
    return this.items().find(i => i.product.id === productId)?.quantity ?? 0;
  }

  // ── Clear cart ─────────────────────────────────────────────────
  clearCart(): void {
    this.items.set([]);
  }

  // ── Private helpers ────────────────────────────────────────────
  private getEffectivePrice(product: Product): number {
    if (product.discountPercentage > 0) {
      return parseFloat((product.price * (1 - product.discountPercentage / 100)).toFixed(2));
    }
    return product.price;
  }

  private loadFromStorage(): CartItem[] {
    try {
      const stored = localStorage.getItem(CART_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }
}

import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatStepperModule } from '@angular/material/stepper';
import { CurrencyPipe } from '@angular/common';

import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { CartItem } from '../../models/product.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule,
    MatCardModule, MatDividerModule, MatStepperModule,
    CurrencyPipe
  ],
  template: `
    <!-- ── Success Screen ── -->
    @if (orderPlaced()) {
      <div class="container page-enter">
        <div class="success-screen">
          <div class="success-icon">
            <mat-icon>check_circle</mat-icon>
          </div>
          <h1 class="success-title">Order Placed Successfully!</h1>
          <p class="success-msg">
            Thank you for your purchase, <strong>{{ placedName() }}</strong>!
            Your order has been confirmed and will be delivered to your address.
          </p>
          <div class="success-meta">
            <span class="meta-chip">
              <mat-icon inline>local_shipping</mat-icon>
              Estimated delivery: 3-5 business days
            </span>
          </div>
          <button mat-raised-button class="continue-btn" (click)="continueShopping()">
            <mat-icon>storefront</mat-icon>
            Continue Shopping
          </button>
        </div>
      </div>
    }

    <!-- ── Checkout Form ── -->
    @if (!orderPlaced()) {
      <div class="container page-enter">

        <div class="page-header">
          <h1 class="page-title">Checkout</h1>
          <p class="page-subtitle">Complete your order details</p>
        </div>

        <div class="checkout-layout">

          <!-- Form Panel -->
          <section>
            <mat-card class="form-card">
              <mat-card-content>

                <h2 class="section-title">
                  <mat-icon>person</mat-icon>
                  Delivery Information
                </h2>

                <form [formGroup]="checkoutForm" class="checkout-form">

                  <!-- Name + Email -->
                  <div class="form-row">
                    <mat-form-field appearance="outline">
                      <mat-label>Full Name</mat-label>
                      <input matInput formControlName="name" placeholder="John Doe" />
                      <mat-icon matPrefix>person_outline</mat-icon>
                      @if (f['name'].invalid && f['name'].touched) {
                        <mat-error>
                          @if (f['name'].errors?.['required']) { Name is required }
                          @if (f['name'].errors?.['minlength']) { At least 2 characters }
                        </mat-error>
                      }
                    </mat-form-field>

                    <mat-form-field appearance="outline">
                      <mat-label>Email Address</mat-label>
                      <input matInput type="email" formControlName="email" placeholder="you@example.com" />
                      <mat-icon matPrefix>email</mat-icon>
                      @if (f['email'].invalid && f['email'].touched) {
                        <mat-error>
                          @if (f['email'].errors?.['required']) { Email is required }
                          @if (f['email'].errors?.['email']) { Enter a valid email address }
                        </mat-error>
                      }
                    </mat-form-field>
                  </div>

                  <!-- Phone -->
                  <mat-form-field appearance="outline">
                    <mat-label>Phone Number</mat-label>
                    <input
                      matInput
                      type="tel"
                      formControlName="phone"
                      placeholder="10-digit number"
                      maxlength="10"
                    />
                    <mat-icon matPrefix>phone</mat-icon>
                    <mat-hint>10 digits required</mat-hint>
                    @if (f['phone'].invalid && f['phone'].touched) {
                      <mat-error>
                        @if (f['phone'].errors?.['required']) { Phone number is required }
                        @if (f['phone'].errors?.['pattern']) { Enter exactly 10 digits }
                      </mat-error>
                    }
                  </mat-form-field>

                  <!-- Address -->
                  <mat-form-field appearance="outline">
                    <mat-label>Delivery Address</mat-label>
                    <textarea
                      matInput
                      formControlName="address"
                      rows="3"
                      placeholder="123 Main St, City, State - 000000"
                    ></textarea>
                    <mat-icon matPrefix>home</mat-icon>
                    <mat-hint>Minimum 10 characters</mat-hint>
                    @if (f['address'].invalid && f['address'].touched) {
                      <mat-error>
                        @if (f['address'].errors?.['required']) { Address is required }
                        @if (f['address'].errors?.['minlength']) { At least 10 characters required }
                      </mat-error>
                    }
                  </mat-form-field>

                  <!-- Form status indicator -->
                  <div class="form-status" [class.valid]="checkoutForm.valid">
                    <mat-icon>{{ checkoutForm.valid ? 'check_circle' : 'info' }}</mat-icon>
                    {{ checkoutForm.valid ? 'All fields valid — ready to place order' : 'Please fill all required fields correctly' }}
                  </div>

                  <!-- Place Order -->
                  <button
                    mat-raised-button
                    class="place-order-btn"
                    type="submit"
                    [disabled]="checkoutForm.invalid"
                    (click)="placeOrder()"
                  >
                    <mat-icon>check_circle</mat-icon>
                    Place Order — {{ cartSvc.total() | currency }}
                  </button>

                </form>

              </mat-card-content>
            </mat-card>
          </section>

          <!-- Order Summary -->
          <aside>
            <mat-card class="summary-card mat-elevation-z2">
              <mat-card-content>

                <h2 class="summary-title">Order Summary</h2>
                <mat-divider />

                <!-- Items list -->
                <div class="order-items">
                  @for (item of cartSvc.items(); track item.product.id) {
                    <div class="order-item">
                      <div class="order-item-img">
                        <img
                          [src]="item.product.image"
                          [alt]="item.product.title"
                          (error)="onImageError($event)"
                        />
                      </div>
                      <div class="order-item-info">
                        <span class="order-item-name">{{ item.product.title }}</span>
                        <span class="order-item-qty">Qty: {{ item.quantity }}</span>
                      </div>
                      <span class="order-item-price">
                        {{ lineTotal(item) | currency }}
                      </span>
                    </div>
                  }
                </div>

                <mat-divider />

                <div class="cost-breakdown">
                  <div class="cost-row">
                    <span>Subtotal</span>
                    <span>{{ cartSvc.subtotal() | currency }}</span>
                  </div>
                  <div class="cost-row">
                    <span>Shipping</span>
                    <span class="free">FREE</span>
                  </div>
                  <div class="cost-row">
                    <span>Tax (8%)</span>
                    <span>{{ cartSvc.tax() | currency }}</span>
                  </div>
                </div>

                <mat-divider />

                <div class="grand-total">
                  <span>Total</span>
                  <span class="total-val">{{ cartSvc.total() | currency }}</span>
                </div>

              </mat-card-content>
            </mat-card>
          </aside>

        </div>
      </div>
    }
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

    .checkout-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 2rem;
      padding-bottom: 3rem;
      align-items: start;
    }

    /* ── Form ── */
    .form-card {
      border-radius: var(--radius-lg) !important;
      border: 1px solid var(--border) !important;
      box-shadow: var(--shadow-sm) !important;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 20px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }

    .checkout-form {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .form-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.82rem;
      font-weight: 500;
      background: #fef3c7;
      color: #d97706;
      margin-top: 4px;
      transition: all 0.3s ease;
    }

    .form-status.valid {
      background: #dcfce7;
      color: #16a34a;
    }

    .place-order-btn {
      width: 100% !important;
      height: 52px !important;
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      font-size: 1rem !important;
      font-weight: 700 !important;
      gap: 8px;
      margin-top: 6px !important;
      transition: all var(--transition) !important;
    }

    .place-order-btn:hover:not(:disabled) {
      background: var(--accent-hover) !important;
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg) !important;
    }

    .place-order-btn:disabled {
      background: var(--surface-3) !important;
      color: var(--text-muted) !important;
    }

    /* ── Summary ── */
    .summary-card {
      border-radius: var(--radius-lg) !important;
      border: 1px solid var(--border) !important;
      position: sticky;
      top: 84px;
    }

    .summary-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.2rem;
      font-weight: 700;
      margin-bottom: 14px;
    }

    .order-items {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 12px 0;
      max-height: 280px;
      overflow-y: auto;
    }

    .order-item {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .order-item-img {
      width: 46px;
      height: 46px;
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: var(--surface-2);
      border: 1px solid var(--border);
      flex-shrink: 0;
    }

    .order-item-img img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 3px;
    }

    .order-item-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .order-item-name {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .order-item-qty {
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .order-item-price {
      font-size: 0.82rem;
      font-weight: 700;
      white-space: nowrap;
    }

    .cost-breakdown {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 12px 0;
    }

    .cost-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
      color: var(--text-secondary);
    }

    .free {
      color: #16a34a;
      font-weight: 700;
    }

    .grand-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 14px;
      font-weight: 700;
      font-size: 1rem;
    }

    .total-val {
      font-size: 1.4rem;
      color: var(--text-primary);
    }

    /* ── Success ── */
    .success-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 5rem 2rem;
      max-width: 520px;
      margin: 0 auto;
      gap: 14px;
    }

    .success-icon {
      width: 88px;
      height: 88px;
      background: #dcfce7;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: popIn 0.5s cubic-bezier(0.34,1.56,0.64,1);
    }

    .success-icon mat-icon {
      font-size: 44px !important;
      width: 44px !important;
      height: 44px !important;
      color: #16a34a;
    }

    @keyframes popIn {
      0% { transform: scale(0); }
      100% { transform: scale(1); }
    }

    .success-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.9rem;
      font-weight: 700;
      margin: 0;
    }

    .success-msg {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.7;
      margin: 0;
    }

    .success-meta {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
    }

    .meta-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: var(--surface-3);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 500;
      padding: 6px 14px;
      border-radius: 20px;
    }

    .continue-btn {
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      height: 48px !important;
      font-weight: 600 !important;
      gap: 8px;
      margin-top: 8px !important;
    }

    @media (max-width: 900px) {
      .checkout-layout { grid-template-columns: 1fr; }
      .summary-card { position: static; }
    }

    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class CheckoutComponent {
  private fb     = inject(FormBuilder);
  private router = inject(Router);

  cartSvc    = inject(CartService);
  productSvc = inject(ProductService);

  orderPlaced = signal(false);
  placedName  = signal('');

  // ── Reactive Form ──────────────────────────────────────────────
  checkoutForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    address: ['', [Validators.required, Validators.minLength(10)]]
  });

  // Convenience getter
  get f(): { [key: string]: AbstractControl } {
    return this.checkoutForm.controls;
  }

  // ── Place Order ────────────────────────────────────────────────
  placeOrder(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }
    this.placedName.set(this.checkoutForm.value.name);
    this.cartSvc.clearCart();
    this.orderPlaced.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  lineTotal(item: CartItem): number {
    return parseFloat(
      (this.productSvc.getDiscountedPrice(item.product) * item.quantity).toFixed(2)
    );
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src =
      'https://placehold.co/46x46/f8f7f4/9b9bab?text=?';
  }
}

import { Routes } from '@angular/router';
import { cartGuard } from './guards/cart.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/product-list/product-list.component').then(m => m.ProductListComponent),
    title: 'Products — QuickShop'
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent),
    title: 'Product Detail — QuickShop'
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart.component').then(m => m.CartComponent),
    title: 'Cart — QuickShop'
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent),
    canActivate: [cartGuard],
    title: 'Checkout — QuickShop'
  },
  {
    path: '**',
    redirectTo: 'products'
  }
];

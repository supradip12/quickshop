import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export const cartGuard: CanActivateFn = () => {
  const cartService = inject(CartService);
  const router      = inject(Router);
  const snackBar    = inject(MatSnackBar);

  if (cartService.isEmpty()) {
    snackBar.open(
      '🛒 Your cart is empty! Add items before checking out.',
      'OK',
      { duration: 3500, panelClass: ['snack-warn'] }
    );
    router.navigate(['/products']);
    return false;
  }
  return true;
};

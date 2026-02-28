# 🛍️ QuickShop — Angular Mini Product Catalog

A fully-featured Angular 17 e-commerce product browsing & shopping cart app built with Angular Signals, Material UI, Reactive Forms, and Lazy-Loaded Routes.

---

## 📦 NPM Packages Used

### Core Angular (dependencies)
| Package | Version | Purpose |
|---|---|---|
| `@angular/core` | ^17.3.0 | Core framework — Components, Signals, computed(), effect() |
| `@angular/common` | ^17.3.0 | Common pipes (CurrencyPipe, DecimalPipe, AsyncPipe) |
| `@angular/router` | ^17.3.0 | Client-side routing, route guards, lazy loading |
| `@angular/forms` | ^17.3.0 | ReactiveFormsModule — FormBuilder, Validators |
| `@angular/animations` | ^17.3.0 | Material UI animations |
| `@angular/platform-browser` | ^17.3.0 | Browser bootstrap |
| `@angular/platform-browser-dynamic` | ^17.3.0 | JIT compilation for dev |
| `@angular/compiler` | ^17.3.0 | Angular template compiler |

### Angular Material UI (dependencies)
| Package | Version | Purpose |
|---|---|---|
| `@angular/material` | ^17.3.0 | Full Material Design component library |
| `@angular/cdk` | ^17.3.0 | Component Dev Kit (required by Material) |

**Material Components Used:**
- `MatToolbarModule` — Header toolbar
- `MatButtonModule` — All buttons (mat-button, mat-raised-button, mat-icon-button, mat-stroked-button)
- `MatIconModule` — Material icons throughout
- `MatBadgeModule` — Cart count badge in header
- `MatCardModule` — Product cards, form cards, summary cards
- `MatFormFieldModule` + `MatInputModule` — Form fields with labels/errors
- `MatSelectModule` — Category filter and sort dropdowns
- `MatProgressSpinnerModule` — Loading spinner
- `MatProgressBarModule` — 5-second loading progress bar
- `MatSnackBarModule` — Toast notifications (add-to-cart, guard messages)
- `MatDividerModule` — Visual dividers in cart/checkout
- `MatChipsModule` — Category chips, filter tags
- `MatTooltipModule` — Hover tooltips on buttons
- `MatTableModule` — Cart items layout
- `MatStepperModule` — Checkout stepper (optional)

### RxJS + Utilities (dependencies)
| Package | Version | Purpose |
|---|---|---|
| `rxjs` | ~7.8.0 | delay(), catchError(), of() for fake API simulation |
| `tslib` | ^2.3.0 | TypeScript helper functions |
| `zone.js` | ~0.14.3 | Angular change detection |

### Dev Dependencies
| Package | Version | Purpose |
|---|---|---|
| `@angular/cli` | ^17.3.0 | `ng serve`, `ng build`, `ng generate` |
| `@angular-devkit/build-angular` | ^17.3.0 | Webpack/esbuild build tooling |
| `@angular/compiler-cli` | ^17.3.0 | AOT compilation |
| `typescript` | ~5.4.2 | TypeScript compiler |
| `@types/node` | ^18.18.0 | Node.js type definitions |
| `karma` + plugins | ~6.4.0 | Unit testing runner |
| `jasmine-core` | ~5.1.0 | Unit testing framework |

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x
- Angular CLI 17

### Installation

```bash
# 1. Clone or unzip the project
cd quickshop

# 2. Install all dependencies
npm install

# 3. Start the development server
npm start
# OR
ng serve --open
```

App runs at: **http://localhost:4200**

### Build for Production
```bash
npm run build:prod
# Output in: dist/quickshop/
```

---

## 📁 Project Structure

```
quickshop/
├── angular.json                    ← Angular workspace config
├── tsconfig.json                   ← TypeScript config
├── tsconfig.app.json               ← App-specific TS config
├── package.json                    ← All npm dependencies
│
└── src/
    ├── main.ts                     ← Bootstrap entry point
    ├── index.html                  ← Root HTML (fonts, icons)
    ├── styles.scss                 ← Global styles + CSS variables
    │
    └── app/
        ├── app.component.ts        ← Root component (header + router-outlet)
        ├── app.config.ts           ← Application config (providers)
        ├── app.routes.ts           ← Route definitions with lazy loading
        │
        ├── models/
        │   └── product.model.ts    ← Product, CartItem, Review interfaces
        │
        ├── services/
        │   ├── product.service.ts  ← Products state, fake API call (5s delay),
        │   │                         computed filtered/sorted list, signals
        │   └── cart.service.ts     ← Cart signals, effect() for localStorage,
        │                             add/remove/update/clear cart
        │
        ├── guards/
        │   └── cart.guard.ts       ← CanActivate: blocks /checkout if cart empty
        │
        ├── components/             ← Shared/reusable components
        │   ├── header/
        │   │   └── header.component.ts     ← Sticky header, nav links, cart badge
        │   ├── product-card/
        │   │   └── product-card.component.ts  ← Reusable product card
        │   ├── loading-spinner/
        │   │   └── loading-spinner.component.ts  ← Spinner + progress bar
        │   └── empty-state/
        │       └── empty-state.component.ts      ← Reusable empty/error state
        │
        └── pages/                  ← Route-level components (lazy loaded)
            ├── product-list/
            │   └── product-list.component.ts  ← /products route
            ├── product-detail/
            │   └── product-detail.component.ts ← /products/:id route
            ├── cart/
            │   └── cart.component.ts          ← /cart route
            └── checkout/
                └── checkout.component.ts      ← /checkout route (guarded)
```

---

## ✅ Features Implemented

### 1. Product List Page (`/products`)
- ✅ Grid of 22 products (12 from DummyJSON + 10 from FakeStore)
- ✅ Product card: image, name, price, rating, brand, category, source badge
- ✅ `@for` directive to render product list
- ✅ `@if` for loading/empty/error states

### 2. Search & Filter with Signals
- ✅ Search box (filters by title + brand)
- ✅ Category dropdown (all unique categories)
- ✅ Sort dropdown: Price Low→High, Price High→Low, Name A→Z, Top Rated
- ✅ Price range filter (min/max inputs)
- ✅ "Showing X products" count display
- ✅ All logic in `computed()` signals in `ProductService`
- ✅ Reset filters button

### 3. Shopping Cart System
- ✅ `CartService` with `signal<CartItem[]>` as single source of truth
- ✅ `computed()` for totalItems, subtotal, tax, total, isEmpty
- ✅ Add/remove/update quantity/clear cart actions
- ✅ `effect()` persists cart to `localStorage` on every change
- ✅ Cart badge in header (real-time via signal)
- ✅ Empty state on cart page

### 4. Routing & Navigation
- ✅ `/products` — Product list
- ✅ `/products/:id` — Product detail
- ✅ `/cart` — Cart page
- ✅ `/checkout` — Checkout (guarded)
- ✅ All routes lazy-loaded with `loadComponent()`
- ✅ `cartGuard` blocks `/checkout` if cart is empty → shows snackbar
- ✅ Header nav with `routerLinkActive` highlighting

### 5. Checkout Form (Reactive Forms)
- ✅ FormBuilder with FormGroup
- ✅ Name (required, minLength 2)
- ✅ Email (required, Validators.email)
- ✅ Phone (required, pattern: exactly 10 digits)
- ✅ Address (required, minLength 10)
- ✅ Inline error messages under each field (shown on touch)
- ✅ "Place Order" button disabled until form valid
- ✅ Order summary sidebar with all cart items
- ✅ Success screen after submission, clears cart, back to products

### 6. UI Polish
- ✅ Loading spinner + animated progress bar (5-second fake API delay)
- ✅ Error state with retry button
- ✅ Empty states for: no products found, empty cart, product not found
- ✅ Mobile responsive grid (CSS Grid auto-fill)
- ✅ Angular Material Design throughout
- ✅ MatSnackBar notifications for add-to-cart, guard messages

### 🌟 Good-to-Have Features
- ✅ Sort products (price asc/desc, name, rating)
- ✅ Cart quantity +/- controls with auto-updated total
- ✅ Price range filter (min/max)

---

## 🔑 Key Angular Concepts Used

| Concept | Where Used |
|---|---|
| `signal()` | `ProductService.allProducts`, `CartService.items`, `loadState`, filters |
| `computed()` | `filteredProducts`, `categories`, `totalItems`, `subtotal`, `tax`, `total`, `isEmpty` |
| `effect()` | `CartService` constructor — persists cart to localStorage |
| `@for` | Product grid, cart items, order summary items |
| `@if` / `@else` | Loading state, error state, empty state, success screen |
| Standalone Components | All components — no NgModules |
| Lazy Loading | All page components loaded with `loadComponent()` |
| `CanActivateFn` Guard | `cartGuard` — prevents checkout with empty cart |
| `ReactiveFormsModule` | Checkout form with FormBuilder + Validators |
| Route Parameters | `ActivatedRoute.snapshot.paramMap.get('id')` in ProductDetail |
| `HttpClient` | `ProductService.loadProducts()` — GET from `assets/products.json` |
| `RouterLink` / `RouterLinkActive` | Header navigation, back buttons |
| `inject()` | All dependency injection (modern function-based) |
| `toSignal()` | Available for converting Observables to Signals |

---

## 🎨 Theming

Custom CSS variables defined in `styles.scss`:
- `--primary: #1a1a2e` — Dark navy header
- `--accent: #e94560` — Red accent (buttons, badges)
- `--gold: #f0a500` — Gold for ratings
- Material theme: `indigo-pink` prebuilt

---

## 📡 Fake API Details

The `ProductService.loadProducts()` method simulates a real API call:

```typescript
this.http
  .get<Product[]>('assets/products.json')  // reads local JSON
  .pipe(
    delay(5000),                           // ← 5-second fake network delay
    catchError(() => { /* handle error */ return of([]); })
  )
  .subscribe(...)
```

The `ProductListComponent` drives a visual progress bar that fills over 5 seconds using `setInterval`, matching the fake delay.

---

## 🔧 Generate New Components

```bash
# Component
ng generate component components/my-component --standalone

# Service
ng generate service services/my-service

# Guard
ng generate guard guards/my-guard

# Page component
ng generate component pages/my-page --standalone
```

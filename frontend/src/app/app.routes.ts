import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: 'productos', loadComponent: () => import('./features/products/product-list/product-list.component').then(m => m.ProductListComponent) },
  { path: 'productos/nuevo', loadComponent: () => import('./features/products/product-form/product-form.component').then(m => m.ProductFormComponent) },
  { path: 'productos/editar/:id', loadComponent: () => import('./features/products/product-form/product-form.component').then(m => m.ProductFormComponent) },
  { path: 'productos/consulta/:id', loadComponent: () => import('./features/products/product-view/product-view.component').then(m => m.ProductViewComponent) },
  { path: 'transacciones', loadComponent: () => import('./features/transactions/transaction-list/transaction-list.component').then(m => m.TransactionListComponent) },
  { path: 'transacciones/nueva', loadComponent: () => import('./features/transactions/transaction-form/transaction-form.component').then(m => m.TransactionFormComponent) },
  { path: 'transacciones/editar/:id', loadComponent: () => import('./features/transactions/transaction-form/transaction-form.component').then(m => m.TransactionFormComponent) },
  { path: 'transacciones/consulta/:id', loadComponent: () => import('./features/transactions/transaction-view/transaction-view.component').then(m => m.TransactionViewComponent) },
  { path: 'busqueda', loadComponent: () => import('./features/search/search-filters/search-filters.component').then(m => m.SearchFiltersComponent) }
];

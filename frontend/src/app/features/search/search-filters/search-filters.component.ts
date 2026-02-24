import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';
import { TransactionService, Transaction, PagedTransactions } from '../../../core/services/transaction.service';

type FilterType = 'productId' | 'type' | 'from' | 'to' | 'category' | 'productName';

interface ActiveFilter {
  id: FilterType;
  label: string;
  value: string;
}

@Component({
  selector: 'app-search-filters',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './search-filters.component.html',
  styleUrl: './search-filters.component.css'
})
export class SearchFiltersComponent implements OnInit {
  activeFilters: ActiveFilter[] = [];
  availableFilters: { id: FilterType; label: string }[] = [
    { id: 'productName', label: 'Nombre producto' },
    { id: 'category', label: 'Categoría' },
    { id: 'productId', label: 'ID Producto (transacciones)' },
    { id: 'type', label: 'Tipo transacción' },
    { id: 'from', label: 'Fecha desde' },
    { id: 'to', label: 'Fecha hasta' }
  ];
  products: Product[] = [];
  transactions: Transaction[] = [];
  totalProducts = 0;
  totalTransactions = 0;
  pageProducts = 1;
  pageTransactions = 1;
  pageSize = 10;
  loadingProducts = false;
  loadingTransactions = false;
  viewMode: 'products' | 'transactions' | 'both' = 'both';
  /** Cuando se filtra por productId, datos del producto para historial (nombre y stock). */
  productForHistory: Product | null = null;

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(q => {
      const productId = q['productId'];
      if (productId && !this.activeFilters.some(f => f.id === 'productId')) {
        this.addFilter('productId');
        this.setFilterValue('productId', productId);
        this.viewMode = 'transactions';
      }
    });
    this.runSearch();
  }

  isFilterActive(id: FilterType): boolean {
    return this.activeFilters.some(f => f.id === id);
  }

  addFilter(id: FilterType): void {
    if (this.isFilterActive(id)) return;
    const a = this.availableFilters.find(x => x.id === id);
    this.activeFilters.push({ id, label: a?.label ?? id, value: '' });
  }

  removeFilter(id: FilterType): void {
    this.activeFilters = this.activeFilters.filter(f => f.id !== id);
    this.runSearch();
  }

  getFilterValue(id: FilterType): string {
    return this.activeFilters.find(f => f.id === id)?.value ?? '';
  }

  setFilterValue(id: FilterType, value: string): void {
    const f = this.activeFilters.find(x => x.id === id);
    if (f) f.value = value;
  }

  runSearch(): void {
    const category = this.getFilterValue('category');
    const productName = this.getFilterValue('productName');
    const productId = this.getFilterValue('productId');
    const type = this.getFilterValue('type');
    const from = this.getFilterValue('from');
    const to = this.getFilterValue('to');

    if (this.viewMode === 'products' || this.viewMode === 'both') {
      this.loadingProducts = true;
      this.productService.getList(category || undefined, productName || undefined, 1, this.pageSize).subscribe({
        next: (r) => { this.products = r.items; this.totalProducts = r.total; this.loadingProducts = false; },
        error: () => { this.loadingProducts = false; }
      });
    }
    if (this.viewMode === 'transactions' || this.viewMode === 'both') {
      this.loadingTransactions = true;
      this.transactionService.getList({
        productId: productId || undefined,
        type: type || undefined,
        from: from || undefined,
        to: to || undefined,
        page: 1,
        pageSize: this.pageSize
      }).subscribe({
        next: (r) => { this.transactions = r.items; this.totalTransactions = r.total; this.loadingTransactions = false; },
        error: () => { this.loadingTransactions = false; }
      });
    }
    this.productForHistory = null;
    if (productId) {
      this.productService.getById(productId).subscribe({
        next: (p) => { this.productForHistory = p; },
        error: () => { this.productForHistory = null; }
      });
    }
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleString();
  }
}

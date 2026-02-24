import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';
import { TransactionService, Transaction, PagedTransactions } from '../../../core/services/transaction.service';

type FilterType = 'productId' | 'type' | 'from' | 'to' | 'category' | 'productName' | 'productCreatedFrom' | 'productCreatedTo';

const ALL_FILTERS: { id: FilterType; label: string }[] = [
  { id: 'productName', label: 'Nombre producto' },
  { id: 'category', label: 'Categoría' },
  { id: 'productCreatedFrom', label: 'Fecha creación desde' },
  { id: 'productCreatedTo', label: 'Fecha creación hasta' },
  { id: 'productId', label: 'ID Producto (transacciones)' },
  { id: 'type', label: 'Tipo transacción' },
  { id: 'from', label: 'Fecha desde' },
  { id: 'to', label: 'Fecha hasta' }
];

const PRODUCT_FILTER_IDS: FilterType[] = ['productName', 'category', 'productCreatedFrom', 'productCreatedTo'];
const TRANSACTION_FILTER_IDS: FilterType[] = ['productId', 'type', 'from', 'to'];

@Component({
  selector: 'app-search-filters',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './search-filters.component.html',
  styleUrl: './search-filters.component.css'
})
export class SearchFiltersComponent implements OnInit {
  filterValues: Record<FilterType, string> = ALL_FILTERS.reduce((acc, f) => ({ ...acc, [f.id]: '' }), {} as Record<FilterType, string>);
  filterPlaceholders: Record<FilterType, string> = {
    productName: 'Ej. Laptop, Monitor',
    category: 'Ej. Electrónica, Oficina',
    productCreatedFrom: '',
    productCreatedTo: '',
    productId: 'UUID del producto',
    type: '',
    from: '',
    to: ''
  };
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
  productForHistory: Product | null = null;

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(q => {
      const productId = q['productId'];
      if (productId) {
        this.filterValues['productId'] = productId;
        this.viewMode = 'transactions';
      }
    });
    this.runSearch();
  }

  get filtersForCurrentView(): { id: FilterType; label: string }[] {
    if (this.viewMode === 'products') return ALL_FILTERS.filter(x => PRODUCT_FILTER_IDS.includes(x.id));
    if (this.viewMode === 'transactions') return ALL_FILTERS.filter(x => TRANSACTION_FILTER_IDS.includes(x.id));
    return ALL_FILTERS;
  }

  getFilterValue(id: FilterType): string {
    return this.filterValues[id] ?? '';
  }

  setFilterValue(id: FilterType, value: string): void {
    this.filterValues[id] = value;
  }

  setViewMode(mode: 'products' | 'transactions' | 'both'): void {
    this.viewMode = mode;
    this.runSearch();
  }

  runSearch(): void {
    const category = this.getFilterValue('category');
    const productName = this.getFilterValue('productName');
    const productCreatedFrom = this.getFilterValue('productCreatedFrom');
    const productCreatedTo = this.getFilterValue('productCreatedTo');
    const productId = this.getFilterValue('productId');
    const type = this.getFilterValue('type');
    const from = this.getFilterValue('from');
    const to = this.getFilterValue('to');

    if (this.viewMode === 'products' || this.viewMode === 'both') {
      this.loadingProducts = true;
      this.productService.getList(category || undefined, productName || undefined, productCreatedFrom || undefined, productCreatedTo || undefined, 1, this.pageSize).subscribe({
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

  getPlaceholder(filterId: FilterType): string {
    return this.filterPlaceholders[filterId] || '';
  }
}

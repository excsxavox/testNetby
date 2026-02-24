import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, PagedResult } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { getErrorMessage } from '../../../core/models/api-response';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit {
  result: PagedResult<Product> | null = null;
  loading = false;
  categoryFilter = '';
  nameFilter = '';
  page = 1;
  pageSize = 10;

  constructor(
    private productService: ProductService,
    private notif: NotificationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.productService.getList(this.categoryFilter || undefined, this.nameFilter || undefined, undefined, undefined, this.page, this.pageSize).subscribe({
      next: (r) => { this.result = r; this.loading = false; },
      error: (err) => { this.notif.error(getErrorMessage(err, 'Error al cargar productos')); this.loading = false; }
    });
  }

  onPageChange(p: number): void {
    this.page = p;
    this.load();
  }

  delete(id: string, name: string): void {
    if (!confirm(`¿Eliminar el producto "${name}"?`)) return;
    this.productService.delete(id).subscribe({
      next: () => { this.notif.success('Producto eliminado'); this.load(); },
      error: (err) => this.notif.error(getErrorMessage(err, 'Error al eliminar'))
    });
  }

  get totalPages(): number {
    if (!this.result) return 0;
    return Math.ceil(this.result.total / this.result.pageSize) || 1;
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>Consulta de producto</h1>
      <a routerLink="/productos" class="btn">Volver al listado</a>
    </div>
    <div *ngIf="product as p" class="card">
      <p><strong>Nombre:</strong> {{ p.name }}</p>
      <p><strong>Descripción:</strong> {{ p.description ?? '-' }}</p>
      <p><strong>Categoría:</strong> {{ p.category }}</p>
      <p><strong>Precio:</strong> {{ p.price | number:'1.2-2' }}</p>
      <p><strong>Stock:</strong> {{ p.stock }}</p>
      <p *ngIf="p.imageUrl"><strong>Imagen:</strong> <a [href]="p.imageUrl" target="_blank">{{ p.imageUrl }}</a></p>
      <div class="actions">
        <a [routerLink]="['/productos/editar', p.id]" class="btn btn-primary">Editar</a>
        <a [routerLink]="['/busqueda']" [queryParams]="{ productId: p.id }" class="btn">Ver historial de transacciones</a>
      </div>
    </div>
    <p *ngIf="!product && !loading">Producto no encontrado.</p>
    <p *ngIf="loading">Cargando...</p>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .card { max-width: 500px; padding: 1rem; border: 1px solid #eee; border-radius: 8px; }
    .card p { margin: 0.5rem 0; }
    .actions { margin-top: 1rem; }
  `]
})
export class ProductViewComponent implements OnInit {
  product: Product | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.productService.getById(id).subscribe({
      next: (p) => { this.product = p; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}

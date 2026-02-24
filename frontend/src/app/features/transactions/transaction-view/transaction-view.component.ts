import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TransactionService, Transaction } from '../../../core/services/transaction.service';

@Component({
  selector: 'app-transaction-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>Consulta de transacción</h1>
      <a routerLink="/transacciones" class="btn">Volver al listado</a>
    </div>
    <div *ngIf="transaction as tx" class="card">
      <p><strong>Fecha:</strong> {{ formatDate(tx.date) }}</p>
      <p><strong>Tipo:</strong> {{ tx.type }}</p>
      <p><strong>Producto ID:</strong> {{ tx.productId }}</p>
      <p><strong>Cantidad:</strong> {{ tx.quantity }}</p>
      <p><strong>Precio unitario:</strong> {{ tx.unitPrice | number:'1.2-2' }}</p>
      <p><strong>Total:</strong> {{ tx.totalPrice | number:'1.2-2' }}</p>
      <p><strong>Detalle:</strong> {{ tx.detail ?? '-' }}</p>
      <div class="actions">
        <a [routerLink]="['/transacciones/editar', tx.id]" class="btn btn-primary">Editar</a>
      </div>
    </div>
    <p *ngIf="!transaction && !loading">Transacción no encontrada.</p>
    <p *ngIf="loading">Cargando...</p>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .card { max-width: 500px; padding: 1rem; border: 1px solid #eee; border-radius: 8px; }
    .card p { margin: 0.5rem 0; }
    .actions { margin-top: 1rem; }
  `]
})
export class TransactionViewComponent implements OnInit {
  transaction: Transaction | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.transactionService.getById(id).subscribe({
      next: (t) => { this.transaction = t; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleString();
  }
}

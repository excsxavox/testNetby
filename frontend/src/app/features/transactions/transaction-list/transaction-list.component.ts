import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TransactionService, Transaction, PagedTransactions } from '../../../core/services/transaction.service';
import { NotificationService } from '../../../core/services/notification.service';
import { getErrorMessage } from '../../../core/models/api-response';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.css'
})
export class TransactionListComponent implements OnInit {
  result: PagedTransactions | null = null;
  loading = false;
  page = 1;
  pageSize = 10;
  typeFilter = '';
  fromFilter = '';
  toFilter = '';

  constructor(
    private transactionService: TransactionService,
    private notif: NotificationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.transactionService.getList({
      type: this.typeFilter || undefined,
      from: this.fromFilter || undefined,
      to: this.toFilter || undefined,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: (r) => { this.result = r; this.loading = false; },
      error: (err) => { this.notif.error(getErrorMessage(err, 'Error al cargar transacciones')); this.loading = false; }
    });
  }

  onPageChange(p: number): void {
    this.page = p;
    this.load();
  }

  delete(id: string): void {
    if (!confirm('¿Eliminar esta transacción? Se revertirá el movimiento de stock.')) return;
    this.transactionService.delete(id).subscribe({
      next: () => { this.notif.success('Transacción eliminada'); this.load(); },
      error: (err) => this.notif.error(getErrorMessage(err, 'Error al eliminar'))
    });
  }

  get totalPages(): number {
    if (!this.result) return 0;
    return Math.ceil(this.result.total / this.result.pageSize) || 1;
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleString();
  }
}

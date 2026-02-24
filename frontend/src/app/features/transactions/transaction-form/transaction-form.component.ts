import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionService } from '../../../core/services/transaction.service';
import { ProductService, Product } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { getErrorMessage } from '../../../core/models/api-response';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.css'
})
export class TransactionFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  loading = false;
  isEdit = false;
  products: Product[] = [];
  selectedProductStock: number | null = null;

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private productService: ProductService,
    private notif: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      type: ['Compra', [Validators.required, Validators.pattern(/^(Compra|Venta)$/)]],
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      detail: ['', Validators.maxLength(500)]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.id) {
      this.loading = true;
      this.transactionService.getById(this.id).subscribe({
        next: (t) => {
          this.form.patchValue({
            type: t.type,
            productId: t.productId,
            quantity: t.quantity,
            unitPrice: t.unitPrice,
            detail: t.detail ?? ''
          });
          this.onProductChange(t.productId);
          this.loading = false;
        },
        error: () => { this.notif.error('Transacción no encontrada'); this.router.navigate(['/transacciones']); }
      });
    }
    this.form.get('productId')?.valueChanges.subscribe(id => this.onProductChange(id));
    this.form.get('type')?.valueChanges.subscribe(() => this.updateStockValidation());
    this.form.get('quantity')?.valueChanges.subscribe(() => this.updateStockValidation());
  }

  loadProducts(): void {
    this.productService.getList(undefined, undefined, undefined, undefined, 1, 500).subscribe({
      next: (r) => { this.products = r.items; }
    });
  }

  onProductChange(productId: string): void {
    if (!productId) { this.selectedProductStock = null; return; }
    this.productService.getById(productId).subscribe({
      next: (p) => { this.selectedProductStock = p.stock; this.updateStockValidation(); }
    });
  }

  updateStockValidation(): void {
    const q = this.form.get('quantity');
    const type = this.form.get('type')?.value;
    if (type === 'Venta' && this.selectedProductStock != null && q) {
      const max = this.selectedProductStock;
      if (q.value > max) q.setErrors({ maxStock: { max } });
      else if (q.hasError('maxStock')) q.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const type = this.form.get('type')?.value;
      const q = this.form.get('quantity');
      if (type === 'Venta' && this.selectedProductStock != null && q?.value > this.selectedProductStock) {
        this.notif.error(`No puede vender más del stock disponible (${this.selectedProductStock}).`);
      } else {
        this.notif.error('Revise los campos requeridos.');
      }
      return;
    }
    this.loading = true;
    const value = { ...this.form.value, date: new Date().toISOString() };
    const req = this.isEdit && this.id
      ? this.transactionService.update(this.id, value)
      : this.transactionService.create(value);
    req.subscribe({
      next: () => {
        this.notif.success(this.isEdit ? 'Transacción actualizada' : 'Transacción creada');
        this.router.navigate(['/transacciones']);
      },
      error: (err) => {
        this.notif.error(getErrorMessage(err, 'Error al guardar'));
        this.loading = false;
      }
    });
  }
}

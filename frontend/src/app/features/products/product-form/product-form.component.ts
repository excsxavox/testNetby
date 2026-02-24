import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { getErrorMessage } from '../../../core/models/api-response';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css'
})
export class ProductFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  loading = false;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private notif: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', Validators.maxLength(1000)],
      category: ['', [Validators.required, Validators.maxLength(100)]],
      imageUrl: ['', Validators.maxLength(500)],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.id) {
      this.loading = true;
      this.productService.getById(this.id).subscribe({
        next: (p) => { this.form.patchValue(p); this.loading = false; },
        error: () => { this.notif.error('Producto no encontrado'); this.router.navigate(['/productos']); }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notif.error('Revise los campos requeridos y formatos.');
      return;
    }
    this.loading = true;
    const value = this.form.value;
    const req = this.isEdit && this.id
      ? this.productService.update(this.id, value)
      : this.productService.create(value);
    req.subscribe({
      next: () => {
        this.notif.success(this.isEdit ? 'Producto actualizado' : 'Producto creado');
        this.router.navigate(['/productos']);
      },
      error: (err) => {
        this.notif.error(getErrorMessage(err, 'Error al guardar'));
        this.loading = false;
      }
    });
  }
}

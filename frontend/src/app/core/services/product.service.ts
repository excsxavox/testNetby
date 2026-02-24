import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  imageUrl: string | null;
  price: number;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = `${environment.productApiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getList(category?: string, name?: string, createdFrom?: string, createdTo?: string, page = 1, pageSize = 10): Observable<PagedResult<Product>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (category) params = params.set('category', category);
    if (name) params = params.set('name', name);
    if (createdFrom) params = params.set('createdFrom', createdFrom);
    if (createdTo) params = params.set('createdTo', createdTo);
    return this.http.get<ApiResponse<PagedResult<Product>>>(this.baseUrl, { params }).pipe(
      map(r => r.data!)
    );
  }

  getById(id: string): Observable<Product> {
    return this.http.get<ApiResponse<Product>>(`${this.baseUrl}/${id}`).pipe(
      map(r => r.data!)
    );
  }

  create(product: Partial<Product>): Observable<Product> {
    return this.http.post<ApiResponse<Product>>(this.baseUrl, product).pipe(
      map(r => r.data!)
    );
  }

  update(id: string, product: Partial<Product>): Observable<Product> {
    return this.http.put<ApiResponse<Product>>(`${this.baseUrl}/${id}`, product).pipe(
      map(r => r.data!)
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ApiResponse<object>>(`${this.baseUrl}/${id}`).pipe(
      map(() => undefined)
    );
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';

export interface Transaction {
  id: string;
  date: string;
  type: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  detail: string | null;
  createdAt?: string;
}

export interface PagedTransactions {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private baseUrl = `${environment.transactionApiUrl}/api/transactions`;

  constructor(private http: HttpClient) {}

  getList(filters: {
    productId?: string;
    type?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  } = {}): Observable<PagedTransactions> {
    let params = new HttpParams()
      .set('page', filters.page ?? 1)
      .set('pageSize', filters.pageSize ?? 10);
    if (filters.productId) params = params.set('productId', filters.productId);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    return this.http.get<ApiResponse<PagedTransactions>>(this.baseUrl, { params }).pipe(
      map(r => r.data!)
    );
  }

  getById(id: string): Observable<Transaction> {
    return this.http.get<ApiResponse<Transaction>>(`${this.baseUrl}/${id}`).pipe(
      map(r => r.data!)
    );
  }

  create(transaction: Partial<Transaction>): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(this.baseUrl, transaction).pipe(
      map(r => r.data!)
    );
  }

  update(id: string, transaction: Partial<Transaction>): Observable<Transaction> {
    return this.http.put<ApiResponse<Transaction>>(`${this.baseUrl}/${id}`, transaction).pipe(
      map(r => r.data!)
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ApiResponse<object>>(`${this.baseUrl}/${id}`).pipe(
      map(() => undefined)
    );
  }
}

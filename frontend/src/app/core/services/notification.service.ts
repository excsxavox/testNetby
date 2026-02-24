import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type MessageType = 'success' | 'error' | 'info';

export interface NotificationMessage {
  type: MessageType;
  text: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private message$ = new Subject<NotificationMessage>();

  get messages() {
    return this.message$.asObservable();
  }

  success(text: string): void {
    this.message$.next({ type: 'success', text });
  }

  error(text: string): void {
    this.message$.next({ type: 'error', text });
  }

  info(text: string): void {
    this.message$.next({ type: 'info', text });
  }
}

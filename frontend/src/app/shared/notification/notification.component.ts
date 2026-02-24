import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService, NotificationMessage } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container" *ngIf="message">
      <div class="toast" [class.success]="message.type === 'success'" [class.error]="message.type === 'error'" [class.info]="message.type === 'info'">
        {{ message.text }}
      </div>
    </div>
  `,
  styles: [`
    .toast-container { position: fixed; top: 1rem; right: 1rem; z-index: 9999; }
    .toast { padding: 0.75rem 1.25rem; border-radius: 8px; color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
    .toast.success { background: #059669; }
    .toast.error { background: #dc2626; }
    .toast.info { background: #2563eb; }
  `]
})
export class NotificationComponent implements OnDestroy {
  message: NotificationMessage | null = null;
  private sub: Subscription;
  private timeout: any;

  constructor(private notif: NotificationService) {
    this.sub = this.notif.messages.subscribe(m => {
      this.message = m;
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => { this.message = null; }, 4000);
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    clearTimeout(this.timeout);
  }
}

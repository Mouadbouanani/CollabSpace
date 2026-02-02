import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification } from '../../models/notification';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-notifications',
  template: `
    <div class="notifications-panel">
      <div class="header">
        <h3>Notifications</h3>
        <button
          mat-icon-button
          *ngIf="hasUnreadNotifications"
          (click)="markAllAsRead()"
          matTooltip="Marquer toutes comme lues">
          <mat-icon>check_circle_outline</mat-icon>
        </button>
      </div>
      <div class="notifications-list" *ngIf="notifications.length > 0; else noNotifications">
        <div
          *ngFor="let notification of notifications"
          class="notification-item"
          [ngClass]="{'unread': !notification.read}">
          <div class="notification-content">
            <strong>{{ notification.type }}</strong>
            <p>{{ notification.message }}</p>
            <small>{{ formatDate(notification.createdAt) }}</small>
          </div>
          <button
            mat-icon-button
            *ngIf="!notification.read"
            (click)="markAsRead(notification.id)"
            matTooltip="Marquer comme lu">
            <mat-icon>check</mat-icon>
          </button>
        </div>
      </div>
      <ng-template #noNotifications>
        <div class="no-notifications">
          <mat-icon>notifications_none</mat-icon>
          <p>Aucune notification</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .notifications-panel {
      width: 350px;
      max-height: 400px;
      overflow-y: auto;
      padding: 16px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .header h3 {
      margin: 0;
      font-size: 1.2rem;
    }

    .notifications-list {
      margin-top: 0;
    }

    .notification-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 8px;
      background-color: #f9f9f9;
      border-left: 3px solid #ccc;
    }

    .notification-item.unread {
      border-left: 3px solid #3f51b5;
      background-color: #f0f4ff;
    }

    .notification-content {
      flex: 1;
    }

    .notification-content strong {
      display: block;
      margin-bottom: 4px;
    }

    .notification-content p {
      margin: 4px 0;
      font-size: 0.9rem;
    }

    .notification-content small {
      color: #777;
      font-size: 0.8rem;
    }

    .no-notifications {
      text-align: center;
      padding: 24px;
      color: #777;
    }

    .no-notifications mat-icon {
      font-size: 3rem;
      height: 3rem;
      width: 3rem;
      margin-bottom: 16px;
    }
  `],
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule]
})
export class NotificationsComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  currentUser: any = null;

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    if (this.currentUser) {
      this.loadNotifications();
    }

    // Subscribe to real-time notifications
    this.notificationService.getNotifications().subscribe(notification => {
      // Add the new notification to the top of the list
      this.notifications.unshift(notification);
    });
  }

  get hasUnreadNotifications(): boolean {
    return this.notifications.some(n => !n.read);
  }

  loadNotifications(): void {
    if (this.currentUser) {
      this.notificationService.refreshNotifications(this.currentUser.id).subscribe(
        notifications => {
          this.notifications = notifications;
        },
        error => {
          console.error('Error loading notifications:', error);
        }
      );
    }
  }

  markAsRead(notificationId: number): void {
    this.notificationService.markAsRead(notificationId).subscribe(
      updatedNotification => {
        // Update the notification in the local list
        const index = this.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
          this.notifications[index].read = true;
        }
      },
      error => {
        console.error('Error marking notification as read:', error);
      }
    );
  }

  markAllAsRead(): void {
    if (this.currentUser) {
      this.notificationService.markAllAsRead(this.currentUser.id).subscribe(
        () => {
          // Update all notifications locally
          this.notifications.forEach(notification => {
            notification.read = true;
          });
        },
        error => {
          console.error('Error marking all notifications as read:', error);
        }
      );
    }
  }

  formatDate(dateValue: string | Date): string {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  ngOnDestroy(): void {
    // Clean up subscriptions if needed
  }
}
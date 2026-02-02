import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, interval } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Notification } from '../../shared/models/notification';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = `${environment.apiGateway}/notifications`;
  private notificationSubject = new Subject<Notification>();
  private notificationsPolling$: any;

  constructor(private http: HttpClient) {
    // Poll for new notifications every 30 seconds
    this.startPolling();
  }

  getNotifications(): Observable<Notification> {
    return this.notificationSubject.asObservable();
  }

  getNotificationsByUser(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/user/${userId}`);
  }

  markAsRead(notificationId: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.apiUrl}/${notificationId}/read`, {});
  }

  markAllAsRead(userId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/user/${userId}/read-all`, {});
  }

  private startPolling(): void {
    // Poll for new notifications every 30 seconds
    this.notificationsPolling$ = interval(30000).subscribe(() => {
      // This would be called with the current user ID when available
      // For now, we'll skip polling until we have a way to get the current user ID
    });
  }

  // Method to trigger manual refresh of notifications
  refreshNotifications(userId: number): Observable<Notification[]> {
    return this.getNotificationsByUser(userId).pipe(
      map(notifications => {
        // Emit each notification to the subject for real-time updates
        notifications.forEach(notification => {
          if (!notification.read) {
            this.notificationSubject.next(notification);
          }
        });
        return notifications;
      }),
      catchError(error => {
        console.error('Error fetching notifications:', error);
        throw error;
      })
    );
  }

  ngOnDestroy(): void {
    if (this.notificationsPolling$) {
      this.notificationsPolling$.unsubscribe();
    }
  }
}
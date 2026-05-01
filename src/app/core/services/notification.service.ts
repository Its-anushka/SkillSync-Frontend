import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Notification {
  id: number;
  userId: number;
  message: string;
  createdAt: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/notification-service/notifications`;

  getMyNotifications(userId: number): Promise<Notification[]> {
    const params = new HttpParams().set('userId', userId);
    return firstValueFrom(this.http.get<Notification[]>(`${this.base}/my`, { params }));
  }

  markAsRead(id: number): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${this.base}/${id}/read`, {}));
  }

  markAllRead(userId: number): Promise<void> {
    const params = new HttpParams().set('userId', userId);
    return firstValueFrom(this.http.put<void>(`${this.base}/read-all`, {}, { params }));
  }
}

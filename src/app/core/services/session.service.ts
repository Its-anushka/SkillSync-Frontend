import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Session, SessionDTO } from '../models';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/session-service/sessions`;

  book(dto: SessionDTO): Promise<Session> {
    return firstValueFrom(this.http.post<Session>(`${this.base}/book`, dto));
  }

  request(dto: SessionDTO): Promise<Session> {
    return firstValueFrom(this.http.post<Session>(`${this.base}`, dto));
  }

  accept(id: number): Promise<Session> {
    return firstValueFrom(this.http.put<Session>(`${this.base}/${id}/accept`, {}));
  }

  reject(id: number): Promise<Session> {
    return firstValueFrom(this.http.put<Session>(`${this.base}/${id}/reject`, {}));
  }

  cancel(id: number): Promise<Session> {
    return firstValueFrom(this.http.put<Session>(`${this.base}/${id}/cancel`, {}));
  }

  complete(id: number): Promise<Session> {
    return firstValueFrom(this.http.put<Session>(`${this.base}/${id}/complete`, {}));
  }

  getByUser(userId: number): Promise<Session[]> {
    return firstValueFrom(this.http.get<Session[]>(`${this.base}/user/${userId}`));
  }

  getMy(userId: number): Promise<Session[]> {
    return firstValueFrom(this.http.get<Session[]>(`${this.base}/my/${userId}`));
  }

  getById(id: number): Promise<Session> {
    return firstValueFrom(this.http.get<Session>(`${this.base}/${id}`));
  }
}

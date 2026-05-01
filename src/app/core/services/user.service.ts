import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserProfile, ProfileRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/user-service/users`;

  getMyProfile(): Promise<UserProfile> {
    return firstValueFrom(
      this.http.get<UserProfile>(`${this.base}/me`)
    );
  }

  createProfile(data: ProfileRequest): Promise<UserProfile> {
    return firstValueFrom(
      this.http.post<UserProfile>(`${this.base}/profile`, data)
    );
  }

  updateProfile(data: ProfileRequest): Promise<UserProfile> {
    return firstValueFrom(
      this.http.put<UserProfile>(`${this.base}/profile`, data)
    );
  }

  getUserById(id: number): Promise<any> {
    return firstValueFrom(
      this.http.get<any>(`${this.base}/${id}`)
    );
  }
}

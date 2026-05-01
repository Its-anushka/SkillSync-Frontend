import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Mentor, MentorRequest, MentorSearchFilters } from '../models';

@Injectable({ providedIn: 'root' })
export class MentorService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/mentor-service/mentors`;

  getAll(): Promise<ApiResponse<Mentor[]>> {
    return firstValueFrom(this.http.get<ApiResponse<Mentor[]>>(`${this.base}/public`));
  }

  getAllForAdmin(): Promise<ApiResponse<Mentor[]>> {
    return firstValueFrom(this.http.get<ApiResponse<Mentor[]>>(`${this.base}/admin/all`));
  }

  getById(id: number): Promise<ApiResponse<Mentor>> {
    return firstValueFrom(this.http.get<ApiResponse<Mentor>>(`${this.base}/public/${id}`));
  }

  search(filters: MentorSearchFilters): Promise<ApiResponse<Mentor[]>> {
    let params = new HttpParams();
    if (filters.skillId) params = params.set('skillId', filters.skillId);
    if (filters.minRating) params = params.set('minRating', filters.minRating);
    if (filters.minExperience) params = params.set('minExperience', filters.minExperience);
    if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice);
    return firstValueFrom(this.http.get<ApiResponse<Mentor[]>>(`${this.base}/public/search`, { params }));
  }

  apply(request: MentorRequest): Promise<ApiResponse<Mentor>> {
    return firstValueFrom(this.http.post<ApiResponse<Mentor>>(`${this.base}/apply`, request));
  }

  approve(id: number): Promise<ApiResponse<any>> {
    return firstValueFrom(this.http.put<ApiResponse<any>>(`${this.base}/admin/${id}`, {}));
  }

  getRating(id: number): Promise<ApiResponse<number>> {
    return firstValueFrom(this.http.get<ApiResponse<number>>(`${this.base}/public/${id}/rating`));
  }

  getMyProfile(): Promise<ApiResponse<Mentor>> {
    return firstValueFrom(this.http.get<ApiResponse<Mentor>>(`${this.base}/me`));
  }

  getApplicationStatus(): Promise<ApiResponse<string>> {
    return firstValueFrom(this.http.get<ApiResponse<string>>(`${this.base}/application-status`));
  }
}

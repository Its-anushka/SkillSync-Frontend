import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Review, ReviewRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/review-service/reviews`;

  submit(req: ReviewRequest): Promise<ApiResponse<Review>> {
    return firstValueFrom(this.http.post<ApiResponse<Review>>(this.base, req));
  }

  getByMentor(mentorId: number): Promise<ApiResponse<Review[]>> {
    return firstValueFrom(this.http.get<ApiResponse<Review[]>>(`${this.base}/mentor/${mentorId}`));
  }
}

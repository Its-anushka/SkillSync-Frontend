import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Skill } from '../models';

@Injectable({ providedIn: 'root' })
export class SkillService {
  private http = inject(HttpClient);
  // Uses API Gateway Discovery locator path for skill-service
  private base = `${environment.apiUrl}/skill-service/skills`;

  getAll(): Promise<any> {
    console.log('Fetching skills from:', `${this.base}/public`);
    return firstValueFrom(
      this.http.get<any>(`${this.base}/public`).pipe(
        tap(res => console.log('SkillService raw response:', res))
      )
    );
  }
}

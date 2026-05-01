import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GroupResponse, CreateGroupRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class GroupService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/group-service/groups`;

  getAll(): Promise<GroupResponse[]> {
    return firstValueFrom(this.http.get<GroupResponse[]>(this.base));
  }

  getById(id: number): Promise<GroupResponse> {
    return firstValueFrom(this.http.get<GroupResponse>(`${this.base}/${id}`));
  }

  getMy(): Promise<GroupResponse[]> {
    return firstValueFrom(this.http.get<GroupResponse[]>(`${this.base}/my`));
  }

  create(req: CreateGroupRequest): Promise<any> {
    return firstValueFrom(this.http.post<any>(this.base, req));
  }

  join(groupId: number): Promise<string> {
    return firstValueFrom(this.http.post<string>(`${this.base}/${groupId}/join`, {}));
  }

  leave(groupId: number): Promise<string> {
    return firstValueFrom(this.http.post<string>(`${this.base}/${groupId}/leave`, {}));
  }

  getMembers(groupId: number): Promise<any[]> {
    return firstValueFrom(this.http.get<any[]>(`${this.base}/${groupId}/members`));
  }
}

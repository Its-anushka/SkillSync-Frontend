import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { SessionService } from '../../../core/services/session.service';
import { AuthStore } from '../../../core/stores/auth.store';
import { Session } from '../../../core/models';

@Component({
  selector: 'app-session-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTabsModule],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <h1>My Sessions</h1>
        <p>Manage your learning sessions</p>
      </div>

      @if (store.isLearner()) {
        <div style="margin-bottom:24px">
          <button mat-raised-button class="ss-btn-primary" routerLink="/sessions/book" id="book-new-session">
            <mat-icon>add</mat-icon> Book New Session
          </button>
        </div>
      }

      @if (loading()) {
        <div class="center-spinner"><mat-spinner diameter="48"></mat-spinner></div>
      } @else {
        <mat-tab-group>
          <mat-tab label="All Sessions">
            <div class="session-grid">
              @for (s of sessions(); track s.id) {
                <div class="ss-card session-card">
                  <div class="session-card-header">
                    <div class="session-icon"><mat-icon>video_call</mat-icon></div>
                    <div>
                      <h3>Session #{{ s.id }}</h3>
                      <span class="ss-chip {{ statusColor(s.status) }}">{{ s.status }}</span>
                    </div>
                  </div>
                  <div class="session-details">
                    <div class="detail-row"><mat-icon>event</mat-icon><span>{{ s.session_Date | date:'medium' }}</span></div>
                    <div class="detail-row"><mat-icon>person</mat-icon><span>Mentor ID: {{ s.mentor_id }}</span></div>
                  </div>
                  @if (store.isMentor() && s.status === 'PENDING') {
                    <div class="action-row">
                      <button mat-raised-button class="ss-btn-primary" (click)="accept(s.id)" [id]="'accept-' + s.id">Accept</button>
                      <button mat-stroked-button class="ss-btn-outline" (click)="reject(s.id)" [id]="'reject-' + s.id">Reject</button>
                    </div>
                  }
                  @if (store.isMentor() && s.status === 'ACCEPTED') {
                    <div class="action-row">
                      <button mat-raised-button class="ss-btn-outline warning" (click)="cancel(s.id)" [id]="'cancel-' + s.id">Cancel Session</button>
                    </div>
                  }
                </div>
              } @empty {
                <div class="empty-full">
                  <mat-icon>event_busy</mat-icon>
                  <h3>No sessions yet</h3>
                  @if (store.isLearner()) { <a routerLink="/sessions/book">Book your first session</a> }
                </div>
              }
            </div>
          </mat-tab>
          <mat-tab label="Pending"><div class="session-grid">@for (s of byStatus('PENDING'); track s.id) {<div class="ss-card session-card"><div class="session-card-header"><div class="session-icon"><mat-icon>hourglass_empty</mat-icon></div><div><h3>Session #{{ s.id }}</h3><span class="ss-chip warning">PENDING</span></div></div></div>}</div></mat-tab>
          <mat-tab label="Completed"><div class="session-grid">@for (s of byStatus('COMPLETED'); track s.id) {<div class="ss-card session-card"><div class="session-card-header"><div class="session-icon"><mat-icon>check_circle</mat-icon></div><div><h3>Session #{{ s.id }}</h3><span class="ss-chip success">COMPLETED</span></div></div></div>}</div></mat-tab>
        </mat-tab-group>
      }
    </div>
  `,
  styles: [`
    .center-spinner { display: flex; justify-content: center; padding: 64px; }
    .session-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding-top: 24px; }
    .session-card { padding: 20px; }
    .session-card-header { display: flex; align-items: center; gap: 14px; margin-bottom: 16px;
      .session-icon { width: 44px; height: 44px; border-radius: 10px; background: rgba(229,57,53,0.1); color: var(--primary); display: flex; align-items: center; justify-content: center; }
      h3 { font-size: 15px; font-weight: 600; margin-bottom: 4px; } }
    .session-details { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;
      .detail-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary); mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--text-muted); } } }
    .action-row { display: flex; gap: 10px; 
      button.warning { border-color: #f57c00; color: #f57c00; &:hover { background: rgba(245, 124, 0, 0.05); } }
    }
    .empty-full { grid-column: 1/-1; display: flex; flex-direction: column; align-items: center; padding: 60px; gap: 12px; color: var(--text-muted);
      mat-icon { font-size: 48px; width: 48px; height: 48px; } h3 { color: var(--text-secondary); } a { color: var(--primary); text-decoration: none; font-weight: 500; } }
  `],
})
export class SessionListComponent implements OnInit {
  store = inject(AuthStore);
  private sessionSvc = inject(SessionService);

  sessions = signal<Session[]>([]);
  loading = signal(true);

  async ngOnInit() {
    try {
      const userId = this.store.user()?.id;
      if (userId) {
        const res = await this.sessionSvc.getMy(userId);
        this.sessions.set(res ?? []);
      }
    } catch { this.sessions.set([]); }
    finally { this.loading.set(false); }
  }

  byStatus(status: string) { return this.sessions().filter(s => s.status === status); }

  async accept(id: number) {
    try { const s = await this.sessionSvc.accept(id); this.sessions.update(list => list.map(item => item.id === id ? s : item)); } catch {}
  }
  async reject(id: number) {
    try { const s = await this.sessionSvc.reject(id); this.sessions.update(list => list.map(item => item.id === id ? s : item)); } catch {}
  }
  async cancel(id: number) {
    try { const s = await this.sessionSvc.cancel(id); this.sessions.update(list => list.map(item => item.id === id ? s : item)); } catch {}
  }

  statusColor(s: string) {
    if (s === 'ACCEPTED') return 'success';
    if (s === 'REJECTED' || s === 'CANCELLED') return 'primary';
    if (s === 'COMPLETED') return 'muted';
    return 'warning';
  }
}

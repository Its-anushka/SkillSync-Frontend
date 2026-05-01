import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MentorService } from '../../core/services/mentor.service';
import { Mentor } from '../../core/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <h1>Admin Console</h1>
        <p>Platform overview and management tools</p>
      </div>

      <!-- KPI Stats -->
      <div class="grid-4" style="margin-bottom:32px">
        @for (k of kpis; track k.label) {
          <div class="stat-card">
            <div class="stat-icon {{ k.color }}"><mat-icon>{{ k.icon }}</mat-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ k.value }}</div>
              <div class="stat-label">{{ k.label }}</div>
            </div>
          </div>
        }
      </div>

      <div class="admin-grid">
        <!-- Pending Approvals -->
        <div class="ss-card admin-section">
          <div class="section-title">Pending Mentor Approvals</div>
          @if (loadingMentors()) {
            <div class="center-spinner"><mat-spinner diameter="32"></mat-spinner></div>
          } @else if (pendingMentors().length === 0) {
            <div class="empty-state"><mat-icon>check_circle</mat-icon><p>All mentors reviewed!</p></div>
          } @else {
            @for (m of pendingMentors(); track m.mentorId) {
              <div class="approval-row">
                <div class="avatar">{{ (m.name ?? 'M').slice(0, 2).toUpperCase() }}</div>
                <div class="mentor-info">
                  <strong>{{ m.name ?? 'Mentor #' + m.mentorId }}</strong>
                  <span>{{ m.experience }} yrs · \${{ m.hourlyRate }}/hr</span>
                </div>
                <button mat-raised-button class="ss-btn-primary approve-btn" (click)="approve(m.mentorId)" [id]="'approve-' + m.mentorId">
                  <mat-icon>check</mat-icon> Approve
                </button>
              </div>
            }
          }
        </div>

        <!-- Activity Feed -->
        <div class="ss-card admin-section">
          <div class="section-title">Recent Activity</div>
          @for (a of activity; track a.msg) {
            <div class="activity-row">
              <div class="activity-dot {{ a.type }}"></div>
              <div>
                <p>{{ a.msg }}</p>
                <span>{{ a.time }}</span>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- All Mentors Table -->
      <div class="ss-card" style="padding:24px;margin-top:0">
        <div class="section-title">All Mentors</div>
        @if (loadingMentors()) {
          <div class="center-spinner"><mat-spinner diameter="32"></mat-spinner></div>
        } @else {
          <div class="mentor-table">
            <div class="table-header">
              <span>ID</span><span>Name</span><span>Experience</span><span>Rate</span><span>Rating</span><span>Status</span><span>Action</span>
            </div>
            @for (m of allMentors(); track m.mentorId) {
              <div class="table-row">
                <span>#{{ m.mentorId }}</span>
                <span>{{ m.name ?? 'Mentor #' + m.mentorId }}</span>
                <span>{{ m.experience }} yrs</span>
                <span>\${{ m.hourlyRate }}/hr</span>
                <span>{{ m.rating?.toFixed(1) ?? '-' }} ⭐</span>
                <span><span class="ss-chip {{ m.status === 'APPROVED' ? 'success' : m.status === 'REJECTED' ? 'primary' : 'warning' }}">{{ m.status }}</span></span>
                <span>
                  @if (m.status === 'PENDING') {
                    <button mat-stroked-button class="ss-btn-outline" style="height:32px;font-size:12px" (click)="approve(m.mentorId)" [id]="'table-approve-' + m.mentorId">Approve</button>
                  }
                </span>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .admin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .admin-section { padding: 24px; }
    .center-spinner { display: flex; justify-content: center; padding: 24px; }
    .empty-state { display: flex; align-items: center; gap: 10px; padding: 24px; color: var(--success);
      mat-icon { font-size: 24px; width: 24px; height: 24px; } }

    .approval-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border);
      &:last-child { border-bottom: none; }
      .mentor-info { flex: 1; display: flex; flex-direction: column; strong { font-size: 14px; } span { font-size: 12px; color: var(--text-muted); } }
      .approve-btn { height: 32px; font-size: 12px; padding: 0 10px; }
    }

    .activity-row { display: flex; align-items: flex-start; gap: 14px; padding: 10px 0; border-bottom: 1px solid var(--border); &:last-child { border-bottom: none; }
      .activity-dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 5px; flex-shrink: 0;
        &.register { background: var(--success); } &.session { background: var(--primary); } &.review { background: var(--warning); } &.group { background: #60a5fa; } }
      p { font-size: 13px; color: var(--text-secondary); } span { font-size: 12px; color: var(--text-muted); } }

    .mentor-table { .table-header, .table-row { display: grid; grid-template-columns: 60px 1fr 100px 90px 80px 100px 100px; gap: 12px; align-items: center; padding: 10px 0; font-size: 13px; border-bottom: 1px solid var(--border); }
      .table-header { color: var(--text-muted); font-weight: 600; font-size: 12px; } .table-row:hover { background: var(--surface-hover); padding-left: 8px; transition: all 0.2s; } }
  `],
})
export class AdminComponent implements OnInit {
  private mentorSvc = inject(MentorService);
  private snack = inject(MatSnackBar);

  allMentors = signal<Mentor[]>([]);
  pendingMentors = signal<Mentor[]>([]);
  loadingMentors = signal(true);

  kpis = [
    { icon: 'people', label: 'Total Users', value: '142', color: 'blue' },
    { icon: 'school', label: 'Active Mentors', value: '0', color: 'green' },
    { icon: 'pending', label: 'Pending Approvals', value: '0', color: 'amber' },
    { icon: 'event', label: 'Sessions Today', value: '18', color: 'red' },
  ];

  activity = [
    { type: 'register', msg: 'New user registered: jane@example.com', time: '2 min ago' },
    { type: 'session', msg: 'Session #47 was accepted by Mentor #3', time: '15 min ago' },
    { type: 'review', msg: 'New 5-star review submitted for Mentor #1', time: '1 hr ago' },
    { type: 'group', msg: 'Learning group "Angular Devs" created', time: '3 hr ago' },
    { type: 'register', msg: 'New mentor application: alex@example.com', time: '5 hr ago' },
  ];

  async ngOnInit() {
    try {
      const res = await this.mentorSvc.getAllForAdmin();
      const mentors = res.data ?? [];
      this.allMentors.set(mentors);
      this.pendingMentors.set(mentors.filter(m => m.status === 'PENDING'));
      const approved = mentors.filter(m => m.status === 'APPROVED').length;
      const pending = mentors.filter(m => m.status === 'PENDING').length;
      this.kpis[1].value = String(approved);
      this.kpis[2].value = String(pending);
    } catch { this.allMentors.set([]); }
    finally { this.loadingMentors.set(false); }
  }

  async approve(id: number) {
    try {
      await this.mentorSvc.approve(id);
      this.allMentors.update(m => m.map(x => x.mentorId === id ? { ...x, status: 'APPROVED' as const } : x));
      this.pendingMentors.update(m => m.filter(x => x.mentorId !== id));
      this.snack.open('Mentor approved! ✅', 'Close', { duration: 3000 });
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Approval failed', 'Close', { duration: 3000 });
    }
  }
}

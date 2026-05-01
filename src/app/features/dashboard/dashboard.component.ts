import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthStore } from '../../core/stores/auth.store';
import { MentorService } from '../../core/services/mentor.service';
import { SessionService } from '../../core/services/session.service';
import { UserService } from '../../core/services/user.service';
import { Mentor, Session, UserProfile } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="page-content fade-in">
      <!-- Profile Warning Banner -->
      @if (!hasProfile() && !loadingProfile()) {
        <div class="profile-banner ss-card warning">
          <div class="banner-content">
            <mat-icon>account_circle</mat-icon>
            <div>
              <h3>Complete your profile</h3>
              <p>Please set up your profile to enable all features and be identified by name.</p>
            </div>
          </div>
          <button mat-raised-button class="ss-btn-primary" routerLink="/profile">
            <mat-icon>edit</mat-icon> Create Profile
          </button>
        </div>
      }

      <div class="page-header">
        <h1>Welcome back, {{ store.userName() }} 👋</h1>
        <p>Here's what's happening on your learning journey today</p>
      </div>

      <!-- Stat Cards -->
      <div class="grid-4" style="margin-bottom:32px">
        @for (stat of stats(); track stat.label) {
          <div class="stat-card">
            <div class="stat-icon {{ stat.color }}">
              <mat-icon>{{ stat.icon }}</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ store.isMentor() ? stat.mentorLabel : stat.label }}</div>
            </div>
          </div>
        }
      </div>

      <div class="dash-grid">
        <!-- Upcoming Sessions -->
        <div class="ss-card dash-section">
          <div class="section-title">
            Upcoming Sessions
            <a routerLink="/sessions">View All</a>
          </div>
          @if (loadingSessions()) {
            <div class="center-spinner"><mat-spinner diameter="32"></mat-spinner></div>
          } @else if (sessions().length === 0) {
            <div class="empty-state">
              <mat-icon>event_busy</mat-icon>
              <p>No upcoming sessions. <a routerLink="/mentors">Book one now!</a></p>
            </div>
          } @else {
            @for (s of sessions().slice(0, 3); track s.id) {
              <div class="session-item">
                <div class="session-icon"><mat-icon>video_call</mat-icon></div>
                <div class="session-info">
                  <strong>Session #{{ s.id }}</strong>
                  <span>{{ s.session_Date | date:'medium' }}</span>
                </div>
                <span class="ss-chip {{ statusColor(s.status) }}">{{ s.status }}</span>
              </div>
            }
          }
        </div>

        <!-- Recommended Mentors -->
        <div class="ss-card dash-section">
          <div class="section-title">
            Recommended Mentors
            <a routerLink="/mentors">Browse All</a>
          </div>
          @if (loadingMentors()) {
            <div class="center-spinner"><mat-spinner diameter="32"></mat-spinner></div>
          } @else if (mentors().length === 0) {
            <div class="empty-state"><mat-icon>person_search</mat-icon><p>No mentors found yet</p></div>
          } @else {
            @for (m of mentors().slice(0, 4); track m.mentorId) {
              <div class="mentor-row">
                <div class="avatar">{{ (m.name ?? 'M').slice(0, 2).toUpperCase() }}</div>
                <div class="mentor-info">
                  <strong>{{ m.name ?? 'Mentor #' + m.mentorId }}</strong>
                  <span>{{ m.experience }} yrs exp · \${{ m.hourlyRate }}/hr</span>
                </div>
                <div class="star-rating">
                  @for (s of starArray(m.rating); track $index) {
                    <mat-icon class="star {{ s }}">star</mat-icon>
                  }
                </div>
              </div>
            }
          }
        </div>
      </div>

      <!-- Quick Actions (Learner / Mentor aware) -->
      <div class="ss-card quick-actions" [class.disabled]="!hasProfile()">
        <div class="section-title">Quick Actions</div>
        <div class="actions-grid">
          @if (store.isLearner() && !store.hasApplied()) {
            <button mat-raised-button class="action-btn" [routerLink]="hasProfile() ? '/mentors' : null" [disabled]="!hasProfile()" id="qa-find-mentor">
              <mat-icon>search</mat-icon> Find a Mentor
            </button>
            <button mat-raised-button class="action-btn" [routerLink]="hasProfile() ? '/sessions' : null" [disabled]="!hasProfile()" id="qa-book-session">
              <mat-icon>add</mat-icon> Book Session
            </button>
            <button mat-raised-button class="action-btn" [routerLink]="hasProfile() ? '/groups' : null" [disabled]="!hasProfile()" id="qa-join-group">
              <mat-icon>group_add</mat-icon> Join Group
            </button>
            <button mat-raised-button class="action-btn" [routerLink]="hasProfile() ? '/mentors/apply' : null" [disabled]="!hasProfile()" id="qa-apply-mentor" style="background: var(--primary) !important; color: #fff !important;">
              <mat-icon>school</mat-icon> Apply as Mentor
            </button>
          }
          @if (store.isLearner() && store.hasApplied()) {
            <div class="pending-badge">
               <mat-icon>hourglass_empty</mat-icon> Mentor Application Pending
            </div>
          }
          @if (store.isMentor()) {
            <button mat-raised-button class="action-btn" routerLink="/sessions" id="qa-my-sessions">
              <mat-icon>event</mat-icon> Manage Sessions
            </button>
            <button mat-raised-button class="action-btn" routerLink="/groups" id="qa-groups">
              <mat-icon>group</mat-icon> Manage Groups
            </button>
            <button mat-raised-button class="action-btn ss-btn-primary" routerLink="/profile" id="qa-mentor-profile">
              <mat-icon>badge</mat-icon> Mentor Profile
            </button>
          }
          @if (store.isAdmin()) {
            <button mat-raised-button class="action-btn" routerLink="/admin" id="qa-admin">
              <mat-icon>admin_panel_settings</mat-icon> Admin Console
            </button>
          }
        </div>
        @if (!hasProfile()) {
          <p class="warning-text">⚠️ Please complete your profile to enable these actions.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;
      @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .dash-section { padding: 24px; }
    .center-spinner { display: flex; justify-content: center; padding: 24px; }
    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 32px; color: var(--text-muted); gap: 8px;
      mat-icon { font-size: 40px; width: 40px; height: 40px; }
      a { color: var(--primary); text-decoration: none; font-weight: 500; } }

    .session-item { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border);
      &:last-child { border-bottom: none; }
      .session-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(229,57,53,0.1); color: var(--primary); display: flex; align-items: center; justify-content: center; }
      .session-info { flex: 1; display: flex; flex-direction: column; strong { font-size: 14px; } span { font-size: 12px; color: var(--text-muted); } } }

    .mentor-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border);
      &:last-child { border-bottom: none; }
      .mentor-info { flex: 1; display: flex; flex-direction: column; strong { font-size: 14px; } span { font-size: 12px; color: var(--text-muted); } }
      .star { font-size: 16px !important; width: 16px !important; height: 16px !important; color: var(--warning); &.empty { color: var(--text-muted); } } }

    .quick-actions { padding: 24px; &.disabled { opacity: 0.8; } }
    .actions-grid { display: flex; flex-wrap: wrap; gap: 12px; }
    .action-btn { background: var(--surface-hover) !important; color: var(--text-primary) !important; display: flex; align-items: center; gap: 8px; }
    
    .profile-banner { display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; margin-bottom: 24px; background: rgba(255, 152, 0, 0.1); border: 1px solid rgba(255, 152, 0, 0.3);
      .banner-content { display: flex; align-items: center; gap: 16px; 
        mat-icon { color: #f57c00; font-size: 32px; width: 32px; height: 32px; }
        h3 { margin: 0; font-size: 16px; }
        p { margin: 4px 0 0; font-size: 14px; color: var(--text-secondary); }
      }
    }
    .warning-text { margin-top: 12px; font-size: 12px; color: #f57c00; font-weight: 500; }
    .pending-badge { background: rgba(255, 152, 0, 0.1); color: #f57c00; padding: 12px 20px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 8px; font-weight: 600; border: 1px solid rgba(255, 152, 0, 0.2); }
  `],
})
export class DashboardComponent implements OnInit {
  store = inject(AuthStore);
  private mentorSvc = inject(MentorService);
  private sessionSvc = inject(SessionService);
  private userSvc = inject(UserService);

  mentors = signal<Mentor[]>([]);
  sessions = signal<Session[]>([]);
  loadingMentors = signal(true);
  loadingSessions = signal(true);
  loadingProfile = signal(true);
  hasProfile = signal(false);

  stats = signal([
    { icon: 'event', label: 'Sessions Booked', mentorLabel: 'Sessions to Conduct', value: '0', color: 'red' },
    { icon: 'people', label: 'Mentors Connected', mentorLabel: 'Students Guided', value: '0', color: 'blue' },
    { icon: 'group', label: 'Groups Joined', mentorLabel: 'Groups Managed', value: '0', color: 'green' },
    { icon: 'star', label: 'Reviews Given', mentorLabel: 'Avg Rating', value: '0', color: 'amber' },
  ]);

  async ngOnInit() {
    await this.checkProfile();
    await Promise.all([this.loadMentors(), this.loadSessions()]);
  }

  async checkProfile() {
    try {
      const profile = await this.userSvc.getMyProfile();
      this.hasProfile.set(!!profile);
    } catch {
      this.hasProfile.set(false);
    } finally {
      this.loadingProfile.set(false);
    }
  }

  async loadMentors() {
    try {
      const res = await this.mentorSvc.getAll();
      this.mentors.set(res.data ?? []);
      this.stats.update(s => { s[1].value = String(res.data?.length ?? 0); return [...s]; });
    } catch { this.mentors.set([]); }
    finally { this.loadingMentors.set(false); }
  }

  async loadSessions() {
    try {
      const userId = this.store.user()?.id;
      if (userId) {
        const res = await this.sessionSvc.getMy(userId);
        this.sessions.set(res ?? []);
        this.stats.update(s => { s[0].value = String(res?.length ?? 0); return [...s]; });
      }
    } catch { this.sessions.set([]); }
    finally { this.loadingSessions.set(false); }
  }

  statusColor(s: string) {
    if (s === 'ACCEPTED') return 'success';
    if (s === 'REJECTED' || s === 'CANCELLED') return 'primary';
    if (s === 'COMPLETED') return 'muted';
    return 'warning';
  }

  starArray(rating: number) {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(rating) ? 'filled' : 'empty');
  }
}


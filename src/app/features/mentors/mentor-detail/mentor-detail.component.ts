import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MentorService } from '../../../core/services/mentor.service';
import { ReviewService } from '../../../core/services/review.service';
import { Mentor, Review } from '../../../core/models';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-mentor-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTabsModule],
  template: `
    <div class="page-content fade-in">
      <button mat-button routerLink="/mentors" class="back-btn" id="back-to-mentors">
        <mat-icon>arrow_back</mat-icon> Back to Mentors
      </button>

      @if (loading()) {
        <div class="center-spinner"><mat-spinner diameter="48"></mat-spinner></div>
      } @else if (mentor()) {
        <div class="mentor-detail-grid">
          <!-- Profile Card -->
          <div class="ss-card profile-card">
            <div class="avatar lg" style="margin: 0 auto 16px">{{ initials() }}</div>
            <h2>{{ mentor()!.name ?? 'Mentor' }}</h2>
            <span class="ss-chip {{ mentor()!.status === 'APPROVED' ? 'success' : 'warning' }}">{{ mentor()!.status }}</span>
            <div class="star-rating" style="justify-content:center;margin:12px 0">
              @for (s of starArray(mentor()!.rating); track $index) {
                <mat-icon class="star {{ s }}">star</mat-icon>
              }
              <span style="font-size:13px;color:var(--text-muted);margin-left:4px">{{ mentor()!.rating?.toFixed(1) }}</span>
            </div>
            <div class="profile-meta">
              <div class="meta-item"><mat-icon>work</mat-icon><span>{{ mentor()!.experience }} years experience</span></div>
              <div class="meta-item"><mat-icon>attach_money</mat-icon><span>\${{ mentor()!.hourlyRate }} / hour</span></div>
            </div>
            @if (authStore.isLearner()) {
              <button mat-raised-button class="ss-btn-primary full-btn" routerLink="/sessions" [id]="'book-' + mentor()!.mentorId">
                <mat-icon>event</mat-icon> Book a Session
              </button>
            }
          </div>

          <!-- Details -->
          <div class="detail-body">
            <mat-tab-group>
              <mat-tab label="About">
                <div class="tab-content">
                  <h3>Bio</h3>
                  <p>{{ mentor()!.bio || 'This mentor has not added a bio yet.' }}</p>
                </div>
              </mat-tab>
              <mat-tab label="Reviews ({{ reviews().length }})">
                <div class="tab-content">
                  @if (reviews().length === 0) {
                    <div class="empty-state"><mat-icon>rate_review</mat-icon><p>No reviews yet</p></div>
                  }
                  @for (r of reviews(); track r.id) {
                    <div class="review-item">
                      <div class="review-header">
                        <div class="avatar sm">U{{ r.userId }}</div>
                        <div class="star-rating">
                          @for (s of starArray(r.rating); track $index) {
                            <mat-icon class="star {{ s }}">star</mat-icon>
                          }
                        </div>
                        <span class="review-date">{{ r.createdAt | date:'mediumDate' }}</span>
                      </div>
                      <p class="review-comment">{{ r.reviewComment }}</p>
                    </div>
                  }
                </div>
              </mat-tab>
            </mat-tab-group>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .back-btn { color: var(--text-secondary); margin-bottom: 20px; }
    .center-spinner { display: flex; justify-content: center; padding: 64px; }
    .mentor-detail-grid { display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: start; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .profile-card { padding: 28px; text-align: center; position: sticky; top: 80px;
      h2 { font-size: 20px; font-weight: 700; margin-bottom: 6px; }
      .profile-meta { margin: 20px 0; display: flex; flex-direction: column; gap: 10px; text-align: left;
        .meta-item { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--text-secondary); mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); } } }
      .full-btn { width: 100%; margin-top: 8px; }
    }
    .detail-body { .tab-content { padding: 20px 0; h3 { font-size: 16px; font-weight: 600; margin-bottom: 10px; } p { color: var(--text-secondary); line-height: 1.7; } } }
    .review-item { border-bottom: 1px solid var(--border); padding: 16px 0;
      .review-header { display: flex; align-items: center; gap: 12px; margin-bottom: 8px;
        .review-date { font-size: 12px; color: var(--text-muted); margin-left: auto; } }
      .review-comment { font-size: 14px; color: var(--text-secondary); line-height: 1.6; } }
    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 40px; gap: 8px; color: var(--text-muted); mat-icon { font-size: 40px; width: 40px; height: 40px; } }
    .star { font-size: 16px !important; width: 16px !important; height: 16px !important; color: var(--warning); &.empty { color: var(--text-muted); } }
  `],
})
export class MentorDetailComponent implements OnInit {
  authStore = inject(AuthStore);
  private route = inject(ActivatedRoute);
  private mentorSvc = inject(MentorService);
  private reviewSvc = inject(ReviewService);

  mentor = signal<Mentor | null>(null);
  reviews = signal<Review[]>([]);
  loading = signal(true);

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      const [mRes, rRes] = await Promise.all([
        this.mentorSvc.getById(id),
        this.reviewSvc.getByMentor(id),
      ]);
      this.mentor.set(mRes.data);
      this.reviews.set(rRes.data ?? []);
    } catch { this.mentor.set(null); }
    finally { this.loading.set(false); }
  }

  initials() { return (this.mentor()?.name ?? 'M').slice(0, 2).toUpperCase(); }
  starArray(r: number) { return Array.from({ length: 5 }, (_, i) => i < Math.round(r) ? 'filled' : 'empty'); }
}

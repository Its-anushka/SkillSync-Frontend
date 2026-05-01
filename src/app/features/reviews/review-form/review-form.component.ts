import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReviewService } from '../../../core/services/review.service';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <h1>Submit a Review</h1>
        <p>Rate and review your mentor to help the community</p>
      </div>

      <div class="review-layout">
        <div class="ss-card review-card">
          <h3>Your Review</h3>

          @if (submitted()) {
            <div class="success-msg">
              <mat-icon>check_circle</mat-icon>
              <div><strong>Review submitted!</strong><p>Thank you for your feedback.</p></div>
            </div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Mentor ID</mat-label>
                <input matInput formControlName="mentorId" type="number" id="review-mentor-id" placeholder="Enter mentor ID" />
                <mat-icon matPrefix>person</mat-icon>
              </mat-form-field>

              <!-- Star Rating -->
              <div class="rating-section">
                <label>Rating</label>
                <div class="star-picker">
                  @for (n of [1,2,3,4,5]; track n) {
                    <button type="button" class="star-btn" (click)="setRating(n)" [id]="'star-' + n" [attr.aria-label]="'Rate ' + n + ' stars'">
                      <mat-icon class="{{ n <= selectedRating() ? 'filled' : 'empty' }}">star</mat-icon>
                    </button>
                  }
                  <span class="rating-label">{{ ratingLabel() }}</span>
                </div>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Your Review</mat-label>
                <textarea matInput formControlName="reviewComment" id="review-comment" rows="5" placeholder="Share your experience with this mentor..."></textarea>
                @if (form.get('reviewComment')?.invalid && form.get('reviewComment')?.touched) {
                  <mat-error>Review comment is required</mat-error>
                }
              </mat-form-field>

              <button mat-raised-button class="ss-btn-primary submit-btn" type="submit" id="submit-review" [disabled]="form.invalid || loading() || selectedRating() === 0">
                @if (loading()) { <mat-spinner diameter="20"></mat-spinner> } @else { Submit Review }
              </button>
            </form>
          }
        </div>

        <div class="ss-card tips-card">
          <h3>💡 Review Tips</h3>
          <div class="divider"></div>
          @for (t of tips; track t.title) {
            <div class="tip"><strong>{{ t.title }}</strong><p>{{ t.desc }}</p></div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .review-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .review-card { padding: 28px; h3 { font-size: 18px; font-weight: 700; margin-bottom: 20px; } }
    .full-width { width: 100%; margin-bottom: 8px; }
    .rating-section { margin-bottom: 20px;
      label { display: block; font-size: 14px; color: var(--text-secondary); margin-bottom: 8px; }
      .star-picker { display: flex; align-items: center; gap: 4px;
        .star-btn { background: none; border: none; cursor: pointer; padding: 2px;
          mat-icon { font-size: 32px; width: 32px; height: 32px; transition: transform 0.1s; &.filled { color: var(--warning); } &.empty { color: var(--text-muted); } }
          &:hover mat-icon { transform: scale(1.2); }
        }
        .rating-label { margin-left: 8px; font-size: 14px; color: var(--text-secondary); }
      }
    }
    .submit-btn { width: 100%; height: 48px; display: flex; align-items: center; justify-content: center; margin-top: 8px; }
    .success-msg { display: flex; align-items: flex-start; gap: 16px; background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.3); border-radius: var(--radius-md); padding: 20px;
      mat-icon { color: var(--success); font-size: 28px; width: 28px; height: 28px; }
      strong { display: block; font-size: 16px; margin-bottom: 4px; } p { color: var(--text-muted); font-size: 14px; } }
    .tips-card { padding: 24px; h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
      .tip { margin-bottom: 16px; strong { display: block; font-size: 14px; margin-bottom: 2px; } p { font-size: 13px; color: var(--text-muted); } } }
  `],
})
export class ReviewFormComponent {
  store = inject(AuthStore);
  private reviewSvc = inject(ReviewService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  selectedRating = signal(0);
  loading = signal(false);
  submitted = signal(false);

  form = this.fb.group({
    mentorId: [null, Validators.required],
    reviewComment: ['', Validators.required],
  });

  tips = [
    { title: 'Be specific', desc: 'Mention what topics you covered and what helped most.' },
    { title: 'Be honest', desc: 'Your honest feedback helps other learners make better decisions.' },
    { title: 'Be respectful', desc: 'Constructive criticism is welcome; personal attacks are not.' },
  ];

  ratingLabel() {
    const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
    return labels[this.selectedRating()] ?? '';
  }

  setRating(n: number) { this.selectedRating.set(n); }

  async onSubmit() {
    if (this.form.invalid || this.selectedRating() === 0) return;
    this.loading.set(true);
    try {
      await this.reviewSvc.submit({
        mentorId: Number(this.form.get('mentorId')?.value),
        userId: this.store.user()?.id ?? 0,
        rating: this.selectedRating(),
        reviewComment: this.form.get('reviewComment')?.value ?? '',
      });
      this.submitted.set(true);
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Failed to submit review', 'Close', { duration: 3000 });
    } finally {
      this.loading.set(false);
    }
  }
}

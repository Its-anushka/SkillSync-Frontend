import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SessionService } from '../../../core/services/session.service';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-book-session',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatStepperModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatDatepickerModule,
    MatNativeDateModule, MatProgressSpinnerModule, MatSnackBarModule,
  ],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <h1>Book a Session</h1>
        <p>Schedule a 1-on-1 session with your chosen mentor</p>
      </div>

      <div class="book-layout">
        <div class="ss-card stepper-card">
          <mat-stepper [linear]="true" #stepper orientation="horizontal">
            <!-- Step 1: Mentor ID -->
            <mat-step [stepControl]="step1" label="Select Mentor">
              <form [formGroup]="step1">
                <p class="step-hint">Enter the ID of the mentor you want to book</p>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Mentor ID</mat-label>
                  <input matInput formControlName="mentorId" type="number" id="book-mentor-id" placeholder="e.g. 1" />
                  <mat-icon matPrefix>person</mat-icon>
                  @if (step1.get('mentorId')?.invalid && step1.get('mentorId')?.touched) {
                    <mat-error>Mentor ID is required</mat-error>
                  }
                </mat-form-field>
                <div class="step-actions">
                  <button mat-raised-button class="ss-btn-primary" matStepperNext [disabled]="step1.invalid" id="step1-next">Next</button>
                </div>
              </form>
            </mat-step>

            <!-- Step 2: Date & Time -->
            <mat-step [stepControl]="step2" label="Choose Date">
              <form [formGroup]="step2">
                <p class="step-hint">Select a date and time for your session</p>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Session Date</mat-label>
                  <input matInput [matDatepicker]="picker" formControlName="date" id="book-date" [min]="minDate" />
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                  @if (step2.get('date')?.invalid && step2.get('date')?.touched) {
                    <mat-error>Please select a date</mat-error>
                  }
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Time (HH:MM)</mat-label>
                  <input matInput formControlName="time" type="time" id="book-time" />
                  <mat-icon matPrefix>schedule</mat-icon>
                </mat-form-field>
                <div class="step-actions">
                  <button mat-button matStepperPrevious>Back</button>
                  <button mat-raised-button class="ss-btn-primary" matStepperNext [disabled]="step2.invalid" id="step2-next">Next</button>
                </div>
              </form>
            </mat-step>

            <!-- Step 3: Confirm -->
            <mat-step label="Confirm">
              <div class="summary-card">
                <h3>Booking Summary</h3>
                <div class="divider"></div>
                <div class="summary-row"><mat-icon>person</mat-icon><span>Mentor ID: <strong>{{ step1.get('mentorId')?.value }}</strong></span></div>
                <div class="summary-row"><mat-icon>person_outline</mat-icon><span>Your ID: <strong>{{ store.user()?.id }}</strong></span></div>
                <div class="summary-row"><mat-icon>event</mat-icon><span>Date: <strong>{{ step2.get('date')?.value | date:'fullDate' }}</strong></span></div>
                <div class="summary-row"><mat-icon>schedule</mat-icon><span>Time: <strong>{{ step2.get('time')?.value }}</strong></span></div>
              </div>
              <div class="step-actions">
                <button mat-button matStepperPrevious>Back</button>
                <button mat-raised-button class="ss-btn-primary" (click)="confirm()" [disabled]="loading()" id="confirm-booking">
                  @if (loading()) { <mat-spinner diameter="20"></mat-spinner> } @else { Confirm Booking }
                </button>
              </div>
            </mat-step>
          </mat-stepper>
        </div>

        <!-- Info Panel -->
        <div class="ss-card info-card">
          <h3>📋 How it works</h3>
          <div class="divider"></div>
          @for (tip of tips; track tip.icon) {
            <div class="tip-item">
              <span class="tip-icon">{{ tip.icon }}</span>
              <div><strong>{{ tip.title }}</strong><p>{{ tip.desc }}</p></div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .book-layout { display: grid; grid-template-columns: 1fr 340px; gap: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .stepper-card { padding: 28px; }
    .step-hint { color: var(--text-muted); font-size: 14px; margin-bottom: 20px; }
    .full-width { width: 100%; }
    .step-actions { display: flex; gap: 12px; margin-top: 20px; align-items: center; }
    .summary-card { background: var(--surface-hover); border-radius: var(--radius-md); padding: 20px; margin: 20px 0;
      h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
      .summary-row { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-secondary);
        mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); } strong { color: var(--text-primary); } } }
    .info-card { padding: 24px; h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; } }
    .tip-item { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px;
      .tip-icon { font-size: 22px; } strong { display: block; font-size: 14px; margin-bottom: 2px; } p { font-size: 13px; color: var(--text-muted); } }
  `],
})
export class BookSessionComponent {
  store = inject(AuthStore);
  private sessionSvc = inject(SessionService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  loading = signal(false);
  minDate = new Date();

  step1 = this.fb.nonNullable.group({ mentorId: [0, Validators.required] });
  step2 = this.fb.nonNullable.group({ date: ['', Validators.required], time: ['09:00'] });

  tips = [
    { icon: '🔍', title: 'Find Mentor ID', desc: 'Go to the Mentors page to get your mentor\'s ID.' },
    { icon: '📅', title: 'Select Date', desc: 'Pick a future date that works for both of you.' },
    { icon: '✅', title: 'Mentor Approves', desc: 'Your mentor will accept or suggest a new time.' },
    { icon: '🎓', title: 'Learn!', desc: 'Attend the session and grow your skills.' },
  ];

  async confirm() {
    const rawDate = this.step2.get('date')?.value;
    const date = new Date(rawDate || Date.now());
    const time: string = this.step2.get('time')?.value ?? '09:00';
    const [hours, mins] = time.split(':').map(Number);
    date.setHours(hours, mins, 0, 0);

    this.loading.set(true);
    try {
      await this.sessionSvc.book({
        mentor_id: Number(this.step1.get('mentorId')?.value),
        learner_id: this.store.user()?.id ?? 0,
        session_Date: date.toISOString(),
      });
      this.snack.open('Session booked successfully! 🎉', 'Close', { duration: 4000 });
      this.router.navigate(['/sessions']);
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Booking failed', 'Close', { duration: 4000, panelClass: 'error-snack' });
    } finally {
      this.loading.set(false);
    }
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Services & Models
import { MentorService } from '../../../core/services/mentor.service';
import { SkillService } from '../../../core/services/skill.service';
import { UserService } from '../../../core/services/user.service';
import { Skill } from '../../../core/models';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-mentor-apply',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatCheckboxModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="apply-layout">
      <div class="apply-card fade-in">
        <div class="header">
          <mat-icon class="header-icon">school</mat-icon>
          <h2>Apply to be a Mentor</h2>
          <p class="sub">Share your expertise and help others grow.</p>
        </div>

        @if (errorMsg) {
          <div class="error-banner"><mat-icon>error_outline</mat-icon> {{ errorMsg }}</div>
        }
        @if (success) {
          <div class="success-banner">
            <mat-icon>check_circle</mat-icon> 
            Application submitted successfully! It is now pending admin approval.
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Professional Bio</mat-label>
            <textarea matInput formControlName="bio" id="bio" rows="4" placeholder="Tell us about your background and what you can teach..."></textarea>
            @if (form.get('bio')?.invalid && form.get('bio')?.touched) {
              <mat-error>Bio is required (min 50 characters)</mat-error>
            }
          </mat-form-field>

          <div class="row-fields">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Years of Experience</mat-label>
              <input matInput type="number" formControlName="experience" id="experience" placeholder="e.g., 5" min="0" />
              <mat-icon matPrefix>work_history</mat-icon>
              @if (form.get('experience')?.invalid && form.get('experience')?.touched) {
                <mat-error>Experience is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Hourly Rate ($)</mat-label>
              <input matInput type="number" formControlName="hourlyRate" id="hourlyRate" placeholder="e.g., 50" min="0" />
              <mat-icon matPrefix>attach_money</mat-icon>
              @if (form.get('hourlyRate')?.invalid && form.get('hourlyRate')?.touched) {
                <mat-error>Valid rate is required</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="skills-section">
            <label class="section-label">Select Your Skills*</label>
            <div class="skills-grid">
              @for (skill of availableSkills; track skill.id) {
                <mat-checkbox 
                  [checked]="isSkillSelected(skill.id)" 
                  (change)="toggleSkill(skill.id)"
                  class="skill-item">
                  {{ skill.name }}
                </mat-checkbox>
              }
            </div>
            @if (form.get('skillIds')?.invalid && form.get('skillIds')?.touched) {
              <div class="error-text">At least one skill must be selected</div>
            }
          </div>

          <button mat-raised-button type="submit" class="submit-btn ss-btn-primary" [disabled]="loading">
            @if (loading) { <mat-spinner diameter="20"></mat-spinner> } @else { Submit Application }
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .apply-layout {
      min-height: calc(100vh - 64px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      background: var(--background);
    }
    .apply-card {
      background: var(--surface);
      border-radius: var(--radius-lg);
      padding: 40px;
      width: 100%;
      max-width: 600px;
      box-shadow: var(--shadow-md);
      
      .header {
        text-align: center;
        margin-bottom: 32px;
        .header-icon {
          font-size: 48px;
          height: 48px;
          width: 48px;
          color: var(--primary);
          margin-bottom: 16px;
        }
        h2 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
        .sub { color: var(--text-secondary); font-size: 16px; }
      }

      .error-banner { display: flex; align-items: center; gap: 8px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #ef4444; padding: 12px 16px; border-radius: var(--radius-sm); margin-bottom: 24px; font-size: 14px; }
      .success-banner { display: flex; align-items: center; gap: 8px; background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.3); color: var(--success); padding: 12px 16px; border-radius: var(--radius-sm); margin-bottom: 24px; font-size: 14px; }

      .full-width { width: 100%; margin-bottom: 12px; }
      .row-fields {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;
        @media (max-width: 600px) { flex-direction: column; gap: 0; }
        .half-width { flex: 1; width: 100%; }
      }

      .skills-section {
        margin-bottom: 24px;
        .section-label { display: block; font-size: 14px; color: var(--text-secondary); margin-bottom: 12px; font-weight: 600; }
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 12px;
          max-height: 200px;
          overflow-y: auto;
          padding: 16px;
          background: rgba(255,255,255,0.03);
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
          
          /* Custom scrollbar */
          &::-webkit-scrollbar { width: 6px; }
          &::-webkit-scrollbar-thumb { background: var(--border); border-radius: 10px; }
        }
        .skill-item { font-size: 14px; }
        .error-text { color: #ef4444; font-size: 12px; margin-top: 6px; }
      }

      .submit-btn {
        width: 100%;
        height: 52px;
        font-size: 16px;
        margin-top: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md);
      }
    }
  `]
})
export class MentorApplyComponent implements OnInit {
  private skillService = inject(SkillService);
  private mentorService = inject(MentorService);
  private userService = inject(UserService);
  private store = inject(AuthStore);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  availableSkills: Skill[] = [];
  loading = false;
  success = false;
  errorMsg = '';

  form = this.fb.group({
    bio: ['', [Validators.required, Validators.minLength(50)]],
    experience: [null, [Validators.required, Validators.min(0)]],
    hourlyRate: [null, [Validators.required, Validators.min(0)]],
    skillIds: [[] as number[], Validators.required]
  });

  async ngOnInit() {
    try {
      const res: any = await this.skillService.getAll();
      this.availableSkills = Array.isArray(res) ? res : (res.data ?? []);
      console.log('Loaded skills:', this.availableSkills);
    } catch (err) {
      console.error('Failed to load skills', err);
      this.errorMsg = 'Could not load available skills. Please try again later.';
    }
  }

  toggleSkill(id: number) {
    const current = this.form.get('skillIds')?.value || [];
    const index = current.indexOf(id);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(id);
    }
    this.form.get('skillIds')?.setValue([...current]);
    this.form.get('skillIds')?.markAsTouched();
  }

  isSkillSelected(id: number): boolean {
    return (this.form.get('skillIds')?.value || []).includes(id);
  }

  async onSubmit() {
    if (this.form.invalid || (this.form.get('skillIds')?.value?.length || 0) === 0) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    
    try {
      const user = this.store.user();
      if (!user) {
        this.errorMsg = 'You must be logged in to apply.';
        this.loading = false;
        return;
      }

      let profileId: number;
      try {
        const profile = await this.userService.getMyProfile();
        profileId = profile.userId;
      } catch (e) {
        this.errorMsg = 'Please create your profile first before applying to be a mentor.';
        this.loading = false;
        return;
      }

      const formValue = this.form.value;
      const applicationData = {
        userId: profileId,
        email: user.email,
        bio: formValue.bio!,
        experience: formValue.experience!,
        hourlyRate: formValue.hourlyRate!,
        skillIds: formValue.skillIds! as number[]
      };
      
      console.log('Submitting application with data:', applicationData);
      
      await this.mentorService.apply(applicationData);
      
      this.success = true;
      setTimeout(() => this.router.navigate(['/dashboard']), 3000);
    } catch (err: any) {
      console.error('Application failed', err);
      this.errorMsg = err.error?.message || 'Failed to submit application. Ensure you are logged in and have not already applied.';
    } finally {
      this.loading = false;
    }
  }
}

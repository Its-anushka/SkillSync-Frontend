import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { MentorService } from '../../core/services/mentor.service';
import { AuthStore } from '../../core/stores/auth.store';
import { UserProfile, Mentor } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatButtonModule, MatIconModule, MatFormFieldModule, 
    MatInputModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatDividerModule, MatChipsModule
  ],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <div class="title-row">
          <div>
            <h1>My Profile</h1>
            <p>Your identity across SkillSync</p>
          </div>
          @if (currentProfile() && !isEditing()) {
            <button mat-stroked-button class="edit-btn" (click)="isEditing.set(true)">
              <mat-icon>edit</mat-icon> Edit Profile
            </button>
          } @else if (isEditing() && currentProfile()) {
            <button mat-button color="warn" (click)="isEditing.set(false)">
              Cancel
            </button>
          }
        </div>
      </div>

      <div class="profile-layout">
        <!-- ── Left: Profile Card ── -->
        <div class="ss-card main-card">
          @if (loading()) {
            <div class="center-spinner">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else if (!isEditing()) {
            <!-- VIEW MODE -->
            <div class="view-mode">
              <div class="profile-hero">
                <div class="avatar xl">{{ initials() }}</div>
                <div class="hero-details">
                  <div class="name-row">
                    <h2>{{ currentProfile()?.fullName }}</h2>
                    <span class="ss-chip" [ngClass]="store.userRole() === 'MENTOR' ? 'mentor' : 'primary'">
                      {{ store.userRole() }}
                    </span>
                  </div>
                  <p class="email"><mat-icon>email</mat-icon> {{ store.userEmail() }}</p>
                  <p class="location"><mat-icon>location_on</mat-icon> {{ currentProfile()?.location }}</p>
                  @if (store.userRole() === 'MENTOR' && mentorProfile()) {
                    <p class="mentor-id"><mat-icon>fingerprint</mat-icon> Mentor ID: <strong>#{{ mentorProfile()?.mentorId }}</strong></p>
                  }
                </div>
              </div>

              <mat-divider></mat-divider>

              <div class="section">
                <h3>About Me</h3>
                <p class="bio-text">{{ currentProfile()?.bio }}</p>
              </div>

              <div class="section">
                <h3>Skills</h3>
                <mat-chip-set>
                  @for (skill of skillsArray(); track skill) {
                    <mat-chip class="skill-chip">{{ skill }}</mat-chip>
                  }
                </mat-chip-set>
              </div>

              @if (currentProfile()?.phone) {
                <div class="section">
                  <h3>Contact</h3>
                  <p class="phone"><mat-icon>phone</mat-icon> {{ currentProfile()?.phone }}</p>
                </div>
              }
            </div>
          } @else {
            <!-- EDIT MODE -->
            <form [formGroup]="profileForm" (ngSubmit)="save()">
              <div class="profile-header-edit">
                <div class="avatar lg">{{ initials() }}</div>
                <div class="header-info">
                  <h2>{{ isNewUser() ? 'Create Your Profile' : 'Update Your Profile' }}</h2>
                  <p>{{ isNewUser() ? 'Tell us a bit about yourself' : 'Keep your information up to date' }}</p>
                </div>
              </div>

              <div class="grid-2">
                <mat-form-field appearance="outline">
                  <mat-label>Full Name</mat-label>
                  <input matInput formControlName="fullName" placeholder="Ex. John Doe">
                  <mat-icon matPrefix>person</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Location</mat-label>
                  <input matInput formControlName="location" placeholder="Ex. New York, USA">
                  <mat-icon matPrefix>location_on</mat-icon>
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Bio</mat-label>
                <textarea matInput formControlName="bio" rows="3" placeholder="Tell us about your background..."></textarea>
                <mat-icon matPrefix>description</mat-icon>
              </mat-form-field>

              <div class="grid-2">
                <mat-form-field appearance="outline">
                  <mat-label>Phone (Optional)</mat-label>
                  <input matInput formControlName="phone" placeholder="+1 234 567 890">
                  <mat-icon matPrefix>phone</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Skills (Comma separated)</mat-label>
                  <input matInput formControlName="skills" placeholder="Java, Angular, etc.">
                  <mat-icon matPrefix>star</mat-icon>
                </mat-form-field>
              </div>

              <div class="actions">
                <button mat-raised-button class="ss-btn-primary" type="submit" [disabled]="profileForm.invalid || saving()">
                  <mat-icon *ngIf="!saving()">save</mat-icon>
                  <mat-spinner *ngIf="saving()" diameter="20" style="margin-right: 8px"></mat-spinner>
                  {{ isNewUser() ? 'Create Profile' : 'Save Changes' }}
                </button>
              </div>
            </form>
          }
        </div>

        <!-- ── Right: Sidebar Stats / Mentor Details ── -->
        <div class="sidebar-info">
          @if (store.userRole() === 'MENTOR' && mentorProfile()) {
            <div class="ss-card mentor-stat-card">
              <div class="card-header">
                <mat-icon>verified</mat-icon>
                <h3>Mentor Stats</h3>
              </div>
              <div class="stat-grid">
                <div class="stat-item">
                  <span class="label">Experience</span>
                  <span class="value">{{ mentorProfile()?.experience }} Years</span>
                </div>
                <div class="stat-item">
                  <span class="label">Rating</span>
                  <span class="value rating">
                    <mat-icon>star</mat-icon> {{ mentorProfile()?.rating || 'N/A' }}
                  </span>
                </div>
                <div class="stat-item">
                  <span class="label">Rate</span>
                  <span class="value rate">₹{{ mentorProfile()?.hourlyRate }}/hr</span>
                </div>
              </div>
              <button mat-stroked-button class="full-width" color="primary">
                Manage Availability
              </button>
            </div>
          } @else if (store.userRole() === 'USER') {
            <div class="ss-card promo-card">
              <h3>Become a Mentor</h3>
              <p>Share your knowledge and help others grow while earning.</p>
              <button mat-flat-button class="ss-btn-primary full-width" style="margin-top: 12px" routerLink="/mentors/apply">
                Apply Now
              </button>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-layout { display: grid; grid-template-columns: 1fr 300px; gap: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .main-card { padding: 32px; }
    .center-spinner { display: flex; justify-content: center; padding: 48px; }
    
    .title-row { display: flex; justify-content: space-between; align-items: flex-start; }
    
    /* ── View Mode ── */
    .profile-hero { display: flex; gap: 32px; margin-bottom: 32px; align-items: center; }
    .hero-details {
      .name-row { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; h2 { margin: 0; font-size: 28px; } }
      .email, .location { display: flex; align-items: center; gap: 8px; color: var(--text-secondary); margin: 4px 0; mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    }
    
    .section { margin-top: 24px; h3 { font-size: 16px; margin-bottom: 12px; color: var(--text-primary); border-left: 3px solid var(--primary); padding-left: 12px; } }
    .bio-text { color: var(--text-secondary); line-height: 1.6; }
    .skill-chip { background: var(--surface-hover); color: var(--text-primary); font-weight: 500; }
    
    /* ── Edit Mode ── */
    .profile-header-edit { display: flex; align-items: center; gap: 24px; margin-bottom: 32px; 
      .header-info h2 { margin: 0; font-size: 20px; }
      .header-info p { margin: 4px 0 0; color: var(--text-muted); }
    }

    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; @media (max-width: 600px) { grid-template-columns: 1fr; } }
    .full-width { width: 100%; }
    .actions { display: flex; justify-content: flex-end; margin-top: 16px; }
    
    /* ── Mentor Sidebar ── */
    .mentor-stat-card {
      padding: 24px;
      .card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; color: var(--primary); h3 { margin: 0; color: var(--text-primary); } }
      .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
      .stat-item { display: flex; flex-direction: column; .label { font-size: 12px; color: var(--text-muted); } .value { font-size: 16px; font-weight: 700; } }
      .rating { color: #fbc02d; display: flex; align-items: center; gap: 4px; mat-icon { font-size: 18px; width: 18px; height: 18px; } }
      .rate { color: #2e7d32; }
    }
    
    .promo-card { padding: 24px; background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%); color: white; h3 { margin: 0; } p { font-size: 14px; opacity: 0.9; margin: 12px 0; } }

    .ss-chip.mentor { background: rgba(103, 58, 183, 0.1); color: #673ab7; border: 1px solid rgba(103, 58, 183, 0.2); }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userSvc = inject(UserService);
  private mentorSvc = inject(MentorService);
  store = inject(AuthStore);
  private snack = inject(MatSnackBar);

  profileForm = this.fb.group({
    fullName: ['', Validators.required],
    bio: ['', Validators.required],
    location: ['', Validators.required],
    phone: [''],
    skills: ['', Validators.required],
  });

  loading = signal(true);
  saving = signal(false);
  isEditing = signal(false);
  isNewUser = signal(true);
  currentProfile = signal<UserProfile | null>(null);
  mentorProfile = signal<Mentor | null>(null);

  async ngOnInit() {
    await this.loadProfile();
  }

  async loadProfile() {
    this.loading.set(true);
    try {
      const profile = await this.userSvc.getMyProfile();
      if (profile) {
        this.isNewUser.set(false);
        this.currentProfile.set(profile);
        this.profileForm.patchValue({
          fullName: profile.fullName,
          bio: profile.bio,
          location: profile.location,
          phone: profile.phone || '',
          skills: profile.skills
        });

        // If mentor, fetch mentor specific details
        if (this.store.userRole() === 'MENTOR') {
          try {
            const mProfile = await this.mentorSvc.getMyProfile();
            this.mentorProfile.set(mProfile.data);
          } catch (me) {
            console.error('Error fetching mentor details', me);
          }
        }
      } else {
        this.isNewUser.set(true);
        this.isEditing.set(true);
      }
    } catch (e: any) {
      this.isNewUser.set(true);
      this.isEditing.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  initials() {
    const name = this.currentProfile()?.fullName || this.profileForm.get('fullName')?.value;
    return name ? name.slice(0, 2).toUpperCase() : 'U';
  }

  skillsArray() {
    const skills = this.currentProfile()?.skills;
    return skills ? skills.split(',').map(s => s.trim()) : [];
  }

  async save() {
    if (this.profileForm.invalid) return;
    
    this.saving.set(true);
    try {
      const data = this.profileForm.value as any;
      if (this.isNewUser()) {
        await this.userSvc.createProfile(data);
        this.snack.open('Profile created successfully! ✨', 'Close', { duration: 3000 });
      } else {
        await this.userSvc.updateProfile(data);
        this.snack.open('Profile updated successfully! ✅', 'Close', { duration: 3000 });
      }
      this.isEditing.set(false);
      await this.loadProfile();
    } catch (e: any) {
      this.snack.open(e?.error?.message || 'Error saving profile', 'Close', { duration: 3000 });
    } finally {
      this.saving.set(false);
    }
  }
}


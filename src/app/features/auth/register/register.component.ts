import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule,
  ],
  template: `
    <div class="auth-layout">
      <div class="auth-panel-left">
        <div class="panel-content">
          <div class="brand"><div class="brand-icon">S</div><span>SkillSync</span></div>
          <h1>Start Your <span class="highlight">Learning Journey</span></h1>
          <p>Create your free account and get matched with expert mentors in your field of interest.</p>
          <div class="steps">
            @for (s of steps; track s.num) {
              <div class="step"><span class="step-num">{{ s.num }}</span><div><strong>{{ s.title }}</strong><p>{{ s.desc }}</p></div></div>
            }
          </div>
        </div>
      </div>

      <div class="auth-panel-right">
        <div class="auth-form-card fade-in">
          <h2>Create Account</h2>
          <p class="sub">Join SkillSync for free today</p>

          @if (store.error()) {
            <div class="error-banner"><mat-icon>error_outline</mat-icon> {{ store.error() }}</div>
          }
          @if (success) {
            <div class="success-banner"><mat-icon>check_circle</mat-icon> Account created! Please sign in.</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Full Name</mat-label>
              <input matInput formControlName="name" id="reg-name" placeholder="Jane Doe" />
              <mat-icon matPrefix>person</mat-icon>
              @if (form.get('name')?.invalid && form.get('name')?.touched) {
                <mat-error>Name is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput formControlName="email" type="email" id="reg-email" placeholder="you@example.com" />
              <mat-icon matPrefix>email</mat-icon>
              @if (form.get('email')?.invalid && form.get('email')?.touched) {
                <mat-error>Valid email is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="showPass ? 'text' : 'password'" formControlName="password" id="reg-password" />
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="showPass = !showPass" aria-label="Toggle visibility">
                <mat-icon>{{ showPass ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.errors?.['minlength'] && form.get('password')?.touched) {
                <mat-error>Password must be at least 6 characters</mat-error>
              }
            </mat-form-field>

            <button mat-raised-button type="submit" id="reg-submit" class="submit-btn ss-btn-primary" [disabled]="store.isLoading()">
              @if (store.isLoading()) { <mat-spinner diameter="20"></mat-spinner> } @else { Create Account }
            </button>
          </form>

          <p class="auth-link">Already have an account? <a routerLink="/auth/login" id="go-login">Sign In</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-layout { display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .auth-panel-left {
      background: linear-gradient(135deg, #1a237e 0%, #e53935 100%);
      display: flex; align-items: center; justify-content: center; padding: 48px 40px;
      @media (max-width: 900px) { display: none; }
      .panel-content { max-width: 420px; }
      .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 40px;
        .brand-icon { width: 44px; height: 44px; border-radius: 10px; background: rgba(255,255,255,0.2); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 22px; }
        span { font-size: 22px; font-weight: 700; color: #fff; } }
      h1 { font-size: 32px; font-weight: 800; color: #fff; line-height: 1.2; margin-bottom: 16px; .highlight { color: rgba(255,255,255,0.7); } }
      > .panel-content > p { color: rgba(255,255,255,0.8); margin-bottom: 36px; }
      .steps { display: flex; flex-direction: column; gap: 20px;
        .step { display: flex; align-items: flex-start; gap: 16px;
          .step-num { width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.2); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0; }
          strong { color: #fff; font-size: 14px; } p { color: rgba(255,255,255,0.7); font-size: 13px; } }
      }
    }
    .auth-panel-right { background: var(--surface); display: flex; align-items: center; justify-content: center; padding: 40px 32px; }
    .auth-form-card {
      width: 100%; max-width: 420px;
      h2 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
      .sub { color: var(--text-secondary); margin-bottom: 28px; }
      .error-banner { display: flex; align-items: center; gap: 8px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #ef4444; padding: 10px 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 14px; }
      .success-banner { display: flex; align-items: center; gap: 8px; background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.3); color: var(--success); padding: 10px 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 14px; }
      .full-width { width: 100%; margin-bottom: 4px; }
      .submit-btn { width: 100%; height: 48px; font-size: 16px; margin-top: 8px; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; }
      .auth-link { text-align: center; color: var(--text-secondary); font-size: 14px; a { color: var(--primary); font-weight: 600; text-decoration: none; &:hover { text-decoration: underline; } } }
    }
  `],
})
export class RegisterComponent {
  store = inject(AuthStore);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  showPass = false;
  success = false;
  form = this.fb.group({
    name:     ['', Validators.required],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  steps = [
    { num: '1', title: 'Create Account', desc: 'Sign up in under 60 seconds.' },
    { num: '2', title: 'Find a Mentor', desc: 'Browse and filter by skill, rating, price.' },
    { num: '3', title: 'Book & Learn', desc: 'Schedule sessions and start growing.' },
  ];

  async onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { name, email, password } = this.form.value;
    const ok = await this.store.register({ name: name!, email: email!, password: password! });
    if (ok) {
      this.success = true;
      this.snackBar.open('Account created successfully! Please sign in.', 'Close', { duration: 3000 });
      setTimeout(() => this.router.navigate(['/auth/login']), 1500);
    }
  }
}

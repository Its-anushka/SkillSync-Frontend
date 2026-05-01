import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="auth-layout">
      <!-- ── Left Panel ── -->
      <div class="auth-panel-left">
        <div class="panel-content">
          <div class="brand">
            <div class="brand-icon">S</div>
            <span>SkillSync</span>
          </div>
          <h1>Learn. Grow. <span class="highlight">Connect.</span></h1>
          <p>Join thousands of learners and mentors on SkillSync — the platform designed for peer-driven growth.</p>

          <div class="feature-list">
            @for (f of features; track f.icon) {
              <div class="feature-item">
                <span class="feature-icon">{{ f.icon }}</span>
                <div>
                  <strong>{{ f.title }}</strong>
                  <p>{{ f.desc }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- ── Right Panel ── -->
      <div class="auth-panel-right">
        <div class="auth-form-card fade-in">
          <h2>Welcome back</h2>
          <p class="sub">Sign in to your SkillSync account</p>

          @if (store.error()) {
            <div class="error-banner">
              <mat-icon>error_outline</mat-icon>
              {{ store.error() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput formControlName="email" type="email" id="login-email" placeholder="you@example.com" />
              <mat-icon matPrefix>email</mat-icon>
              @if (form.get('email')?.invalid && form.get('email')?.touched) {
                <mat-error>Valid email is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="showPass ? 'text' : 'password'" formControlName="password" id="login-password" />
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="showPass = !showPass" [attr.aria-label]="showPass ? 'Hide password' : 'Show password'">
                <mat-icon>{{ showPass ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.invalid && form.get('password')?.touched) {
                <mat-error>Password is required</mat-error>
              }
            </mat-form-field>

            <button
              mat-raised-button
              type="submit"
              id="login-submit"
              class="submit-btn ss-btn-primary"
              [disabled]="store.isLoading()">
              @if (store.isLoading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Sign In
              }
            </button>
          </form>

          <div class="divider"><span>or continue with</span></div>

          <div class="social-btns">
            <button mat-stroked-button class="social-btn" id="google-login" type="button" aria-label="Sign in with Google">
              <img src="https://www.google.com/favicon.ico" width="18" alt="Google"> Google
            </button>
            <button mat-stroked-button class="social-btn" id="linkedin-login" type="button" aria-label="Sign in with LinkedIn">
              <mat-icon style="color:#0077b5">link</mat-icon> LinkedIn
            </button>
          </div>

          <p class="auth-link">Don't have an account? <a routerLink="/auth/register" id="go-register">Sign Up</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-layout {
      display: grid; grid-template-columns: 1fr 1fr;
      min-height: 100vh;
      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .auth-panel-left {
      background: linear-gradient(135deg, #b71c1c 0%, #e53935 50%, #c62828 100%);
      display: flex; align-items: center; justify-content: center;
      padding: 48px 40px;
      @media (max-width: 900px) { display: none; }

      .panel-content { max-width: 420px; }

      .brand {
        display: flex; align-items: center; gap: 12px; margin-bottom: 40px;
        .brand-icon {
          width: 44px; height: 44px; border-radius: 10px;
          background: rgba(255,255,255,0.2); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 22px;
        }
        span { font-size: 22px; font-weight: 700; color: #fff; }
      }

      h1 {
        font-size: 36px; font-weight: 800; color: #fff;
        line-height: 1.2; margin-bottom: 16px;
        .highlight { color: rgba(255,255,255,0.65); }
      }

      > .panel-content > p {
        color: rgba(255,255,255,0.8); font-size: 16px; line-height: 1.6; margin-bottom: 36px;
      }

      .feature-list { display: flex; flex-direction: column; gap: 20px; }

      .feature-item {
        display: flex; align-items: flex-start; gap: 16px;
        .feature-icon { font-size: 28px; }
        strong { display: block; color: #fff; font-weight: 600; font-size: 15px; }
        p { color: rgba(255,255,255,0.7); font-size: 13px; margin-top: 2px; }
      }
    }

    .auth-panel-right {
      background: var(--surface);
      display: flex; align-items: center; justify-content: center;
      padding: 40px 32px;
    }

    .auth-form-card {
      width: 100%; max-width: 420px;

      h2 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
      .sub { color: var(--text-secondary); margin-bottom: 28px; }

      .error-banner {
        display: flex; align-items: center; gap: 8px;
        background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
        color: #ef4444; padding: 10px 14px; border-radius: var(--radius-sm);
        margin-bottom: 20px; font-size: 14px;
      }

      .full-width { width: 100%; margin-bottom: 4px; }

      .submit-btn {
        width: 100%; height: 48px; font-size: 16px;
        margin-top: 8px; margin-bottom: 20px;
        display: flex; align-items: center; justify-content: center;
      }

      .divider {
        text-align: center; position: relative; margin: 20px 0;
        &::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: var(--border); }
        span { position: relative; background: var(--surface); padding: 0 12px; color: var(--text-muted); font-size: 13px; }
      }

      .social-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }

      .social-btn {
        height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px;
        color: var(--text-primary) !important;
        border-color: var(--border) !important;
        font-size: 14px;
      }

      .auth-link { text-align: center; color: var(--text-secondary); font-size: 14px;
        a { color: var(--primary); font-weight: 600; text-decoration: none; &:hover { text-decoration: underline; } }
      }
    }
  `],
})
export class LoginComponent {
  store = inject(AuthStore);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  showPass = false;
  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  features = [
    { icon: '🎯', title: 'Expert Mentors', desc: 'Connect with industry professionals ready to guide you.' },
    { icon: '📅', title: 'Flexible Sessions', desc: 'Book 1-on-1 sessions that fit your schedule.' },
    { icon: '👥', title: 'Peer Groups', desc: 'Join learning communities and grow together.' },
  ];

  async onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { email, password } = this.form.value;
    const ok = await this.store.login({ email: email!, password: password! });
    if (ok) this.router.navigate(['/dashboard']);
  }
}

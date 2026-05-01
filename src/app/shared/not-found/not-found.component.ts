import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found-page">
      <div class="nf-content fade-in">
        <div class="nf-code">404</div>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <button mat-raised-button class="ss-btn-primary" routerLink="/dashboard" id="go-home">
          <mat-icon>home</mat-icon> Go Home
        </button>
      </div>
    </div>
  `,
  styles: [`
    .not-found-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--surface); }
    .nf-content { text-align: center; max-width: 400px; padding: 32px; }
    .nf-code { font-size: 120px; font-weight: 800; color: var(--primary); line-height: 1; opacity: 0.6; }
    h1 { font-size: 28px; font-weight: 700; margin-bottom: 12px; color: var(--text-primary); }
    p { color: var(--text-secondary); margin-bottom: 28px; }
  `],
})
export class NotFoundComponent {}

import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthStore } from '../../core/stores/auth.store';
import { UserService } from '../../core/services/user.service';
import { NotificationService, Notification } from '../../core/services/notification.service';
import { CommonModule } from '@angular/common';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  roles: string[];
  hideIfApplied?: boolean;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatSidenavModule, MatIconModule,
    MatButtonModule, MatMenuModule, MatListModule, MatTooltipModule, MatBadgeModule,
  ],
  template: `
    <mat-sidenav-container class="shell-container">
      <!-- ── Sidebar ── -->
      <mat-sidenav
        #sidenav
        [mode]="sidenavMode()"
        [opened]="sidenavOpen()"
        class="shell-sidebar">

        <div class="sidebar-brand">
          <div class="brand-icon">S</div>
          <span class="brand-name">SkillSync</span>
        </div>

        <nav class="sidebar-nav">
          @for (item of visibleNavItems(); track item.route) {
            <a [routerLink]="item.route" routerLinkActive="active" class="nav-item" [matTooltip]="item.label">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <div class="user-chip">
            <div class="avatar sm">{{ initials() }}</div>
            <div class="user-info">
              <span class="user-name">{{ store.userName() }}</span>
              <span class="user-role ss-chip primary">{{ store.userRole() }}</span>
            </div>
          </div>
        </div>
      </mat-sidenav>

      <!-- ── Main Content ── -->
      <mat-sidenav-content class="shell-content">
        <!-- Topbar -->
        <mat-toolbar class="shell-topbar">
          <button mat-icon-button (click)="toggleSidenav()" aria-label="Toggle navigation">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="topbar-spacer"></span>
          <span class="topbar-title">{{ pageTitle() }}</span>
          <span class="topbar-spacer"></span>

          <!-- Notifications -->
          <button mat-icon-button [matMenuTriggerFor]="notifMenu" aria-label="Notifications"
            [matBadge]="unreadCount() > 0 ? unreadCount() : null" matBadgeColor="warn" matBadgeSize="small">
            <mat-icon>{{ unreadCount() > 0 ? 'notifications_active' : 'notifications_none' }}</mat-icon>
          </button>
          <mat-menu #notifMenu="matMenu" class="notif-menu">
            <div style="padding:12px 16px;font-weight:600;font-size:14px;border-bottom:1px solid rgba(255,255,255,0.1)">
              Notifications
              @if (unreadCount() > 0) {
                <button mat-button style="float:right;font-size:11px" (click)="markAllRead($event)">Mark all read</button>
              }
            </div>
            @if (notifications().length === 0) {
              <div style="padding:24px 16px;color:#888;text-align:center;font-size:13px">No notifications</div>
            }
            @for (n of notifications(); track n.id) {
              <button mat-menu-item (click)="markRead(n)" [style.opacity]="n.read ? 0.5 : 1">
                <mat-icon>{{ n.read ? 'done' : 'circle_notifications' }}</mat-icon>
                <span style="white-space:normal;font-size:13px">{{ n.message }}</span>
              </button>
            }
          </mat-menu>

          <!-- User menu -->
          <button mat-icon-button [matMenuTriggerFor]="userMenu" aria-label="User menu">
            <div class="avatar sm">{{ initials() }}</div>
          </button>
          <mat-menu #userMenu="matMenu">
            <div class="menu-header">
              <strong>{{ store.userName() }}</strong>
              <small>{{ store.userEmail() }}</small>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item routerLink="/profile"><mat-icon>person</mat-icon> My Profile</button>
            <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon> Sign Out</button>
          </mat-menu>
        </mat-toolbar>

        <div class="main-area">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }

    /* ── Sidebar ── */
    .shell-sidebar {
      width: 240px;
      background: var(--surface-card);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
    }

    .sidebar-brand {
      display: flex; align-items: center; gap: 12px;
      padding: 20px 20px 16px;
      border-bottom: 1px solid var(--border);

      .brand-icon {
        width: 36px; height: 36px; border-radius: 8px;
        background: var(--primary); color: #fff;
        display: flex; align-items: center; justify-content: center;
        font-weight: 800; font-size: 18px;
      }
      .brand-name { font-size: 18px; font-weight: 700; color: var(--text-primary); }
    }

    .sidebar-nav {
      flex: 1; padding: 12px 10px; overflow-y: auto;

      .nav-item {
        display: flex; align-items: center; gap: 12px;
        padding: 10px 14px; border-radius: var(--radius-sm);
        text-decoration: none; color: var(--text-secondary);
        font-size: 14px; font-weight: 500; margin-bottom: 2px;
        transition: var(--transition);

        mat-icon { font-size: 20px; width: 20px; height: 20px; }

        &:hover { background: var(--surface-hover); color: var(--text-primary); }
        &.active { background: rgba(229,57,53,0.12); color: var(--primary); font-weight: 600; }
      }
    }

    .sidebar-footer {
      padding: 14px 16px;
      border-top: 1px solid var(--border);

      .user-chip {
        display: flex; align-items: center; gap: 10px;
        .user-info { display: flex; flex-direction: column; gap: 2px; }
        .user-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
        .user-role { font-size: 10px; }
      }
    }

    /* ── Topbar ── */
    .shell-topbar {
      height: 64px; position: sticky; top: 0; z-index: 10;
      .topbar-spacer { flex: 1; }
      .topbar-title { font-size: 15px; font-weight: 600; color: var(--text-secondary); }
      .menu-header { padding: 12px 16px; display: flex; flex-direction: column; gap: 2px; small { color: var(--text-muted); } }
    }

    /* ── Main ── */
    .shell-content { background: var(--surface); }
    .main-area { min-height: calc(100vh - 64px); }
  `],
})
export class ShellComponent implements OnInit {
  store = inject(AuthStore);
  private router = inject(Router);
  private userSvc = inject(UserService);
  private notifSvc = inject(NotificationService);

  sidenavOpen = signal(true);
  sidenavMode = signal<'side' | 'over'>('side');
  notifications = signal<Notification[]>([]);
  unreadCount = signal(0);

  async ngOnInit() {
    if (this.store.isAuthenticated()) {
      await this.store.fetchMentorStatus();
      await this.store.refreshRole(); // sync live role from user-service
      await this.loadNotifications();
    }
  }

  async loadNotifications() {
    try {
      const profile = await this.userSvc.getMyProfile();
      const userId = profile.userId;
      if (!userId) return;
      const notifs = await this.notifSvc.getMyNotifications(userId);
      this.notifications.set(notifs);
      this.unreadCount.set(notifs.filter(n => !n.read).length);
    } catch { /* silently ignore */ }
  }

  async markRead(n: Notification) {
    if (n.read) return;
    try {
      await this.notifSvc.markAsRead(n.id);
      this.notifications.update(list => list.map(x => x.id === n.id ? { ...x, read: true } : x));
      this.unreadCount.update(c => Math.max(0, c - 1));
    } catch { }
  }

  async markAllRead(event: Event) {
    event.stopPropagation();
    try {
      const profile = await this.userSvc.getMyProfile();
      await this.notifSvc.markAllRead(profile.userId);
      this.notifications.update(list => list.map(n => ({ ...n, read: true })));
      this.unreadCount.set(0);
    } catch { }
  }

  private navItems: NavItem[] = [
    { icon: 'dashboard',      label: 'Dashboard',   route: '/dashboard', roles: ['USER', 'MENTOR', 'ADMIN'] },
    { icon: 'people',         label: 'Mentors',      route: '/mentors',   roles: ['USER'] },
    { icon: 'school',         label: 'Apply as Mentor', route: '/mentors/apply', roles: ['USER'], hideIfApplied: true },
    { icon: 'event',          label: 'Sessions',     route: '/sessions',  roles: ['USER', 'MENTOR'] },
    { icon: 'group',          label: 'Groups',       route: '/groups',    roles: ['USER', 'MENTOR', 'ADMIN'] },
    { icon: 'star',           label: 'Reviews',      route: '/reviews',   roles: ['USER'] },
    { icon: 'person',         label: 'Profile',      route: '/profile',   roles: ['USER', 'MENTOR', 'ADMIN'] },
    { icon: 'admin_panel_settings', label: 'Admin Console', route: '/admin', roles: ['ADMIN'] },
  ];

  visibleNavItems() {
    const role = this.store.userRole();
    const hasApplied = this.store.hasApplied();
    return this.navItems.filter((n) => {
      if (!role || !n.roles.includes(role)) return false;
      if (n.hideIfApplied && hasApplied) return false;
      return true;
    });
  }

  initials() {
    const name = this.store.userName();
    return name ? name.slice(0, 2).toUpperCase() : 'SS';
  }

  pageTitle() {
    const url = this.router.url.split('/')[1] || 'dashboard';
    return url.charAt(0).toUpperCase() + url.slice(1);
  }

  toggleSidenav() { this.sidenavOpen.update((v) => !v); }

  logout() {
    this.store.logout();
    this.router.navigate(['/auth/login']);
  }
}

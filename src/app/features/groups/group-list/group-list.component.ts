import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { GroupService } from '../../../core/services/group.service';
import { GroupResponse } from '../../../core/models';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-group-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="page-content fade-in">
      <div class="page-header" style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <h1>Learning Groups</h1>
          <p>Browse, join, and create peer learning communities</p>
        </div>
        @if (!store.isAdmin()) {
          <button mat-raised-button class="ss-btn-primary" (click)="showCreate = !showCreate" id="toggle-create-group">
            <mat-icon>add</mat-icon> Create Group
          </button>
        }
      </div>

      <!-- Create Form -->
      @if (showCreate) {
        <div class="ss-card create-form fade-in">
          <h3>New Learning Group</h3>
          <form [formGroup]="createForm" (ngSubmit)="onCreate()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Group Name</mat-label>
              <input matInput formControlName="name" id="group-name" placeholder="e.g. Angular Enthusiasts" />
              @if (createForm.get('name')?.invalid && createForm.get('name')?.touched) {
                <mat-error>Group name is required</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" id="group-desc" rows="3" placeholder="What is this group about?"></textarea>
            </mat-form-field>
            <div style="display:flex;gap:12px">
              <button mat-raised-button class="ss-btn-primary" type="submit" [disabled]="createForm.invalid || creating()" id="submit-create-group">
                @if (creating()) { Creating... } @else { Create Group }
              </button>
              <button mat-button type="button" (click)="showCreate = false">Cancel</button>
            </div>
          </form>
        </div>
      }

      @if (loading()) {
        <div class="center-spinner"><mat-spinner diameter="48"></mat-spinner></div>
      } @else if (groups().length === 0) {
        <div class="empty-full"><mat-icon>group_off</mat-icon><h3>No groups found</h3><p>Be the first to create one!</p></div>
      } @else {
        <div class="grid-3">
          @for (g of groups(); track g.id) {
            <div class="ss-card group-card">
              <div class="group-header">
                <div class="group-avatar">{{ g.name.slice(0, 2).toUpperCase() }}</div>
                <div>
                  <h3>{{ g.name }}</h3>
                  <span class="ss-chip {{ g.active ? 'success' : 'muted' }}">{{ g.active ? 'Active' : 'Inactive' }}</span>
                </div>
              </div>
              <p class="group-desc">{{ g.description || 'No description provided.' }}</p>
              <div class="group-meta">
                <span><mat-icon>person</mat-icon>{{ g.members?.length ?? 0 }} members</span>
                <span><mat-icon>admin_panel_settings</mat-icon>{{ g.createdBy }}</span>
              </div>
              <div class="group-actions">
                @if (isJoined(g.id)) {
                  <button mat-stroked-button class="ss-btn-outline" (click)="leave(g.id)" [id]="'leave-' + g.id">
                    <mat-icon>exit_to_app</mat-icon> Leave
                  </button>
                } @else {
                  <button mat-raised-button class="ss-btn-primary" (click)="join(g.id)" [id]="'join-' + g.id">
                    <mat-icon>group_add</mat-icon> Join
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .create-form { padding: 24px; margin-bottom: 24px; h3 { font-size: 16px; font-weight: 600; margin-bottom: 16px; } }
    .full-width { width: 100%; }
    .center-spinner { display: flex; justify-content: center; padding: 64px; }
    .empty-full { display: flex; flex-direction: column; align-items: center; padding: 80px; gap: 12px; color: var(--text-muted);
      mat-icon { font-size: 56px; width: 56px; height: 56px; } h3 { color: var(--text-secondary); } }
    .group-card { padding: 20px; display: flex; flex-direction: column; gap: 0; }
    .group-header { display: flex; align-items: center; gap: 14px; margin-bottom: 12px;
      .group-avatar { width: 48px; height: 48px; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--primary), #ff8f00); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; }
      h3 { font-size: 16px; font-weight: 600; margin-bottom: 4px; } }
    .group-desc { font-size: 13px; color: var(--text-muted); line-height: 1.5; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .group-meta { display: flex; gap: 16px; margin-bottom: 16px;
      span { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-muted); mat-icon { font-size: 14px; width: 14px; height: 14px; } } }
    .group-actions { margin-top: auto; button { width: 100%; } }
  `],
})
export class GroupListComponent implements OnInit {
  store = inject(AuthStore);
  private groupSvc = inject(GroupService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  groups = signal<GroupResponse[]>([]);
  loading = signal(true);
  creating = signal(false);
  joinedIds = signal<Set<number>>(new Set());
  showCreate = false;

  createForm = this.fb.group({
    name: ['', Validators.required],
    description: [''],
  });

  async ngOnInit() {
    try {
      const res = await this.groupSvc.getAll();
      this.groups.set(res ?? []);
      const myGroups = await this.groupSvc.getMy();
      this.joinedIds.set(new Set(myGroups.map(g => g.id)));
    } catch { this.groups.set([]); }
    finally { this.loading.set(false); }
  }

  isJoined(id: number) { return this.joinedIds().has(id); }

  async join(id: number) {
    try {
      await this.groupSvc.join(id);
      this.joinedIds.update(s => { s.add(id); return new Set(s); });
      this.snack.open('Joined group successfully! 🎉', 'Close', { duration: 3000 });
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Could not join group', 'Close', { duration: 3000 });
    }
  }

  async leave(id: number) {
    try {
      await this.groupSvc.leave(id);
      this.joinedIds.update(s => { s.delete(id); return new Set(s); });
      this.snack.open('Left group', 'Close', { duration: 3000 });
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Could not leave group', 'Close', { duration: 3000 });
    }
  }

  async onCreate() {
    if (this.createForm.invalid) return;
    this.creating.set(true);
    try {
      const { name, description } = this.createForm.value;
      const newGroup = await this.groupSvc.create({ name: name!, description: description ?? '' });
      this.groups.update(g => [...g, newGroup]);
      this.showCreate = false;
      this.createForm.reset();
      this.snack.open('Group created! 🚀', 'Close', { duration: 3000 });
    } catch (e: any) {
      this.snack.open(e?.error?.message ?? 'Failed to create group', 'Close', { duration: 3000 });
    } finally {
      this.creating.set(false);
    }
  }
}

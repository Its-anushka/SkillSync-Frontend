import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MentorService } from '../../../core/services/mentor.service';
import { Mentor } from '../../../core/models';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-mentor-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatSelectModule, MatProgressSpinnerModule],
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <h1>Discover Mentors</h1>
        <p>Find expert mentors filtered by skill, rating, and availability</p>
      </div>

      <!-- Filters -->
      <div class="ss-card filters-bar">
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Search by name</mat-label>
          <input matInput id="mentor-search" (input)="onSearch($any($event.target).value)" placeholder="Search..." />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Min Rating</mat-label>
          <mat-select id="filter-rating" [formControl]="ratingCtrl" (selectionChange)="applyFilters()">
            <mat-option [value]="0">Any Rating</mat-option>
            @for (r of [3,3.5,4,4.5]; track r) { <mat-option [value]="r">{{ r }}+ ⭐</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Max Price ($/hr)</mat-label>
          <mat-select id="filter-price" [formControl]="priceCtrl" (selectionChange)="applyFilters()">
            <mat-option [value]="0">Any Price</mat-option>
            @for (p of [25,50,75,100]; track p) { <mat-option [value]="p">Under \${{ p }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <button mat-stroked-button class="ss-btn-outline" (click)="resetFilters()" id="reset-filters">
          <mat-icon>refresh</mat-icon> Reset
        </button>
      </div>

      <!-- Results -->
      @if (loading()) {
        <div class="center-spinner"><mat-spinner diameter="48"></mat-spinner></div>
      } @else if (filtered().length === 0) {
        <div class="empty-full"><mat-icon>person_search</mat-icon><h3>No mentors found</h3><p>Try adjusting your filters</p></div>
      } @else {
        <p class="result-count">{{ filtered().length }} mentor{{ filtered().length !== 1 ? 's' : '' }} found</p>
        <div class="grid-3">
          @for (m of filtered(); track m.mentorId) {
            <div class="ss-card mentor-card">
              <div class="mentor-header">
                <div class="avatar lg">{{ initials(m) }}</div>
                <div>
                  <h3>{{ m.name ?? 'Mentor #' + m.mentorId }}</h3>
                  <span class="ss-chip {{ m.status === 'APPROVED' ? 'success' : 'warning' }}">{{ m.status }}</span>
                </div>
              </div>
              <p class="mentor-bio">{{ m.bio || 'Passionate mentor ready to help you grow.' }}</p>
              <div class="mentor-meta">
                <span><mat-icon>work</mat-icon> {{ m.experience }} yrs</span>
                <span><mat-icon>attach_money</mat-icon> \${{ m.hourlyRate }}/hr</span>
                <span><mat-icon>star</mat-icon> {{ m.rating?.toFixed(1) ?? 'N/A' }}</span>
              </div>
              <div class="star-rating" style="margin:12px 0">
                @for (s of starArray(m.rating); track $index) {
                  <mat-icon class="star {{ s }}">star</mat-icon>
                }
              </div>
              <button mat-raised-button class="ss-btn-primary full-btn" [routerLink]="['/mentors', m.mentorId]" [id]="'view-mentor-' + m.mentorId">
                View Profile
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; padding: 16px 20px; margin-bottom: 24px; }
    .filter-field { min-width: 180px; }
    .center-spinner { display: flex; justify-content: center; padding: 64px; }
    .result-count { color: var(--text-muted); font-size: 13px; margin-bottom: 16px; }
    .empty-full { display: flex; flex-direction: column; align-items: center; padding: 80px 24px; gap: 12px; color: var(--text-muted);
      mat-icon { font-size: 56px; width: 56px; height: 56px; } h3 { font-size: 20px; color: var(--text-secondary); } }

    .mentor-card { padding: 24px; display: flex; flex-direction: column; gap: 0; }
    .mentor-header { display: flex; align-items: center; gap: 16px; margin-bottom: 14px;
      h3 { font-size: 17px; font-weight: 700; margin-bottom: 4px; } }
    .mentor-bio { font-size: 13px; color: var(--text-muted); margin-bottom: 14px; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .mentor-meta { display: flex; gap: 16px; flex-wrap: wrap;
      span { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--text-secondary);
        mat-icon { font-size: 16px; width: 16px; height: 16px; } } }
    .star { font-size: 16px !important; width: 16px !important; height: 16px !important; color: var(--warning); &.empty { color: var(--text-muted); } }
    .full-btn { width: 100%; margin-top: 16px; }
  `],
})
export class MentorListComponent implements OnInit {
  private mentorSvc = inject(MentorService);
  private searchSubject = new Subject<string>();

  all = signal<Mentor[]>([]);
  filtered = signal<Mentor[]>([]);
  loading = signal(true);
  filterRating = signal(0);
  filterPrice = signal(0);
  searchTerm = signal('');

  ratingCtrl = new FormControl(0);
  priceCtrl = new FormControl(0);

  async ngOnInit() {
    this.searchSubject.pipe(debounceTime(300)).subscribe(() => this.applyFilters());
    try {
      const res = await this.mentorSvc.getAll();
      this.all.set(res.data ?? []);
      this.filtered.set(res.data ?? []);
    } catch { this.all.set([]); this.filtered.set([]); }
    finally { this.loading.set(false); }
  }

  onSearch(term: string) { this.searchTerm.set(term); this.searchSubject.next(term); }

  applyFilters() {
    let result = this.all();
    const term = this.searchTerm().toLowerCase();
    const rating = this.ratingCtrl.value ?? 0;
    const price = this.priceCtrl.value ?? 0;
    if (term) result = result.filter(m => (m.name ?? '').toLowerCase().includes(term) || (m.bio ?? '').toLowerCase().includes(term));
    if (rating > 0) result = result.filter(m => (m.rating ?? 0) >= rating);
    if (price > 0) result = result.filter(m => (m.hourlyRate ?? 999) <= price);
    this.filtered.set(result);
  }

  resetFilters() {
    this.searchTerm.set('');
    this.ratingCtrl.setValue(0);
    this.priceCtrl.setValue(0);
    this.filtered.set(this.all());
  }
  initials(m: Mentor) { return (m.name ?? 'M').slice(0, 2).toUpperCase(); }
  starArray(r: number) { return Array.from({ length: 5 }, (_, i) => i < Math.round(r) ? 'filled' : 'empty'); }
}

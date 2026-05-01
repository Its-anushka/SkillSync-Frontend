import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const REVIEW_ROUTES: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./review-form/review-form.component').then(m => m.ReviewFormComponent),
    canActivate: [roleGuard],
    data: { role: 'ROLE_USER' }
  },
];

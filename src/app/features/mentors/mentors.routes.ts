import { Routes } from '@angular/router';
export const MENTOR_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./mentor-list/mentor-list.component').then(m => m.MentorListComponent) },
  { path: 'apply', loadComponent: () => import('./mentor-apply/mentor-apply.component').then(m => m.MentorApplyComponent) },
  { path: ':id', loadComponent: () => import('./mentor-detail/mentor-detail.component').then(m => m.MentorDetailComponent) },
];

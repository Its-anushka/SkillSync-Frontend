import { Routes } from '@angular/router';
export const SESSION_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./session-list/session-list.component').then(m => m.SessionListComponent) },
  { path: 'book', loadComponent: () => import('./book-session/book-session.component').then(m => m.BookSessionComponent) },
];

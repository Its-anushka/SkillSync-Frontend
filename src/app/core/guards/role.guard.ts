import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthStore } from '../stores/auth.store';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  const requiredRole: string = route.data['role'];
  const userRole = store.userRole();
  if (!userRole) return router.createUrlTree(['/auth/login']);
  const normalised = `ROLE_${userRole}`;
  if (normalised === requiredRole || userRole === requiredRole) return true;
  return router.createUrlTree(['/dashboard']);
};

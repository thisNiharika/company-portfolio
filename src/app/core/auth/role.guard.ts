
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

function getLoggedInRole(): string | null {
  const token = localStorage.getItem('portfolio_access_token');

  if (!token) {
    return null;
  }

  try {
    const payload = token.split('.')[1];

    if (!payload) {
      return null;
    }

    const base64 = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const decoded = JSON.parse(atob(base64));

    return typeof decoded.role === 'string'
      ? decoded.role.toLowerCase()
      : null;

  } catch (error) {
    console.error('Unable to read user role:', error);
    return null;
  }
}

export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as string[];
  const currentRole = getLoggedInRole();

  if (
    currentRole &&
    allowedRoles?.includes(currentRole)
  ) {
    return true;
  }

  if (currentRole === 'viewer') {
    return router.createUrlTree(['/home']);
  }

  return router.createUrlTree(['/admin/login']);
};

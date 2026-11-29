import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError,
  Router,
  RouterOutlet
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { RouteTransitionService } from './core/services/route-transition.service';
import { Header } from './public/layout/header/header';
import { AdminHeader } from './core/auth/admin-header';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Header,
    AdminHeader
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  readonly routeTransition = inject(RouteTransitionService);

  private readonly router = inject(Router);

  readonly routeReady = signal<boolean>(false);

  readonly isHeaderHidden = signal<boolean>(true);

  readonly isAdminLogoutVisible = signal<boolean>(false);

  private readonly headerHiddenRoutes: string[] = [
    '/',
    '/home'
  ];

  constructor() {

    this.updateHeaderVisibility(this.router.url);

    

    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        ),
        takeUntilDestroyed()
      )
      .subscribe((event) => {

        this.updateHeaderVisibility(
          event.urlAfterRedirects
        );

        this.routeReady.set(true);

      });
  }

  private updateHeaderVisibility(url: string): void {

    const currentPath = this.normalizeRoute(url);

    const isAdminRoute =
      currentPath === '/admin' ||
      currentPath.startsWith('/admin/');

    // Show logout on all admin pages except login.
    this.isAdminLogoutVisible.set(
      isAdminRoute && currentPath !== '/admin/login'
    );

    const isExistingHiddenRoute =
      this.headerHiddenRoutes.some(
        (hiddenRoute) =>
          currentPath === hiddenRoute ||
          (
            hiddenRoute !== '/' &&
            currentPath.startsWith(hiddenRoute + '/')
          )
      );

    // Preserve existing public header behavior.
    this.isHeaderHidden.set(
      isAdminRoute || isExistingHiddenRoute
    );
  }

  

  private normalizeRoute(url: string): string {

    const path = url
      .split('?')[0]
      .split('#')[0]
      .replace(/\/+$/, '');

    return path || '/';
  }
}
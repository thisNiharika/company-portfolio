
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  // LOGIN - PUBLIC
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./admin/login/login').then((m) => m.Login),
  },

  // PUBLIC PORTFOLIO
  {
    path: 'home',
    loadComponent: () =>
      import('./public/home/home').then((m) => m.Home),
  },
  {
    path: 'projects',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./public/projects/projects').then((m) => m.Projects),
  },
  {
    path: 'portfolio',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./public/p-design/p-design').then((m) => m.PDesign),
  },
  {
    path: 'projects/:slug',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./public/project-details/project-details').then(
        (m) => m.ProjectDetails,
      ),
  },

  // ADMIN AND EDITOR DASHBOARD
  {
    path: 'admin/dashboard',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/dashboard/dashboard').then((m) => m.Dashboard),
  },

  // PROJECT MANAGEMENT
  {
    path: 'admin/projects',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/projects/project-list/project-list').then(
        (m) => m.ProjectListComponent,
      ),
  },
  {
    path: 'admin/projects/new',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/projects/project-form/project-form').then(
        (m) => m.ProjectForm,
      ),
  },
  {
    path: 'admin/projects/:id/builder',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/projects/project-builder/project-builder').then(
        (m) => m.ProjectBuilder,
      ),
  },
  {
    path: 'admin/projects/:id/edit',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/projects/project-form/project-form').then(
        (m) => m.ProjectForm,
      ),
  },
  {
    path: 'admin/projects/:id/edit-page',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/projects/edit-page/edit-page').then(
        (m) => m.EditPageComponent,
      ),
  },

  // USER MANAGEMENT
  {
    path: 'admin/users/new',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/users/user-form/user-form').then(
        (m) => m.UserFormComponent,
      ),
  },
  {
    path: 'admin/users/:id/edit',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/users/user-form/user-form').then(
        (m) => m.UserFormComponent,
      ),
  },
  {
    path: 'admin/users',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'editor'] },
    loadComponent: () =>
      import('./admin/users/user-list/user-list').then(
        (m) => m.UserListComponent,
      ),
  },

];

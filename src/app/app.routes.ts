
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
// import { adminAuthGuard } from './core/auth/admin-auth.guard';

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

  // ALL PORTFOLIO PAGES - PROTECTED
  {
    path: 'home',
    // canActivate: [authGuard],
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

  // ADMIN - PROTECTED
  {
    path: 'admin/dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'admin/projects',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/projects/project-list/project-list').then(
        (m) => m.ProjectListComponent,
      ),
  },
  {
    path: 'admin/projects/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/projects/project-form/project-form').then(
        (m) => m.ProjectForm,
      ),
  },
  {
    path: 'admin/projects/:id/builder',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/projects/project-builder/project-builder').then(
        (m) => m.ProjectBuilder,
      ),
  },
  {
    path: 'admin/projects/:id/edit',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/projects/project-form/project-form').then(
        (m) => m.ProjectForm,
      ),
  },
  {
    path: 'admin/projects/:id/edit-page',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/projects/edit-page/edit-page').then(
        (m) => m.EditPageComponent,
      ),
  },



  {
    path: 'admin/users/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/users/user-form/user-form').then(
        (m) => m.UserFormComponent
      ),
  },

  {
    path: 'admin/users/:id/edit',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/users/user-form/user-form').then(
        (m) => m.UserFormComponent
      ),
  },

  {
    path: 'admin/roles',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/users/roles/roles').then(
        (m) => m.RolesComponent
      ),
  },


  // USER MANAGEMENT - PROTECTED
  {
    path: 'admin/users',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/users/user-list/user-list').then(
        (m) => m.UserListComponent
      ),
  },

  // FALLBACK - MUST BE LAST
// {
//   path: '**',
//   redirectTo: 'admin/login',
// },


];

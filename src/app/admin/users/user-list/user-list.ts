
import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { UserService } from '../../../core/services/user';

import {
  User,
  UserRole
} from '../../../core/models/user';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css'
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  actorRole: UserRole | null =
    this.authService.getCurrentRole();

  users: User[] = [];

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    if (
      !this.actorRole ||
      this.actorRole === 'viewer'
    ) {
      void this.router.navigate(['/admin/projects']);
      return;
    }

    this.loadUsers();
  }

  get canCreateUsers(): boolean {
    return (
      this.actorRole === 'admin' ||
      this.actorRole === 'editor'
    );
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getUsers().subscribe({
      next: (data: User[]) => {
        this.users = data;
        this.isLoading = false;
      },

      error: (error: unknown) => {
        console.error('Load users error:', error);

        this.errorMessage =
          this.getErrorMessage(
            error,
            'Unable to load users.'
          );

        this.isLoading = false;
      }
    });
  }

  addUser(): void {
    if (!this.canCreateUsers) {
      return;
    }

    void this.router.navigate(['/admin/users/new']);
  }

  editUser(user: User): void {
    if (!this.canManageUser(user)) {
      return;
    }

    void this.router.navigate([
      '/admin/users',
      user.id,
      'edit'
    ]);
  }

  canManageUser(user: User): boolean {
    if (this.actorRole === 'admin') {
      return true;
    }

    return (
      this.actorRole === 'editor' &&
      user.role === 'viewer'
    );
  }

  deleteUser(user: User): void {
    if (!this.canManageUser(user)) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete ${user.username}?`
    );

    if (!confirmed) {
      return;
    }

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.users = this.users.filter(
          item => item.id !== user.id
        );
      },

      error: (error: unknown) => {
        console.error('Delete user error:', error);

        alert(
          this.getErrorMessage(
            error,
            'Unable to delete user.'
          )
        );
      }
    });
  }

  getRoleLabel(role: UserRole): string {
    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  private getErrorMessage(
    error: unknown,
    fallback: string
  ): string {
    const response = error as {
      error?: {
        message?: string | string[];
      };
    };

    const message = response?.error?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    return fallback;
  }
}


import {
  Component,
  OnInit,
  ChangeDetectorRef,
  NgZone,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface ApiUser {
  _id?: string;
  id?: string;
  username: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
  expiryDate?: string | null;
}

interface User {
  id: string;
  username: string;
  role: string;
  status: 'active' | 'inactive';
  expiryDate: string | null;
}

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css'
})
export class UserListComponent implements OnInit {

  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  private apiUrl =
    'https://company-portfolio-api.onrender.com/users';

  users: User[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<ApiUser[]>(this.apiUrl).subscribe({

      next: (data) => {
        console.log('USERS API RESPONSE:', data);

        this.zone.run(() => {
          this.users = data.map(user => ({
            id: user._id || user.id || '',
            username: user.username,
            role: user.role,
            status: user.isActive ? 'active' : 'inactive',
            expiryDate: user.expiryDate ?? null
          }));

          this.isLoading = false;

          this.cdr.detectChanges();

          console.log('USERS DISPLAY DATA:', this.users);
        });
      },

      error: (error) => {
        console.error('Load users error:', error);

        this.zone.run(() => {
          this.users = [];
          this.isLoading = false;
          this.errorMessage =
            error?.error?.message || 'Unable to load users.';

          this.cdr.detectChanges();
        });
      }

    });
  }

  addUser(): void {
    this.router.navigate(['/admin/users/new']);
  }

  editUser(user: User): void {
    this.router.navigate([
      '/admin/users',
      user.id,
      'edit'
    ]);
  }

  deleteUser(user: User): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${user.username}?`
    );

    if (!confirmed) return;

    this.http.delete(`${this.apiUrl}/${user.id}`).subscribe({

      next: () => {
        this.loadUsers();
      },

      error: (error) => {
        console.error('Delete user error:', error);
        alert(
          error?.error?.message || 'Unable to delete user.'
        );
      }

    });
  }

  backToProjects(): void {
    this.router.navigate(['/admin/projects']);
  }

  getRoleLabel(role: string): string {
    return role
      ? role.charAt(0).toUpperCase() + role.slice(1)
      : 'Unknown';
  }
}

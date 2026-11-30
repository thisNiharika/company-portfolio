
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface User {
  id: string;
  name: string;
  username: string;
//   email: string;
  role: string;
  status: string;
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

  private apiUrl = 'https://company-portfolio-api.onrender.com/users';

  users: User[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<User[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Load users error:', error);
        this.errorMessage = 'Unable to load users.';
        this.isLoading = false;
      }
    });
  }

  addUser(): void {
    this.router.navigate(['/admin/users/new']);
  }

  editUser(user: User): void {
    this.router.navigate(['/admin/users', user.id, 'edit']);
  }

  deleteUser(user: User): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) return;

    this.http.delete(`${this.apiUrl}/${user.id}`).subscribe({
      next: () => {
        this.users = this.users.filter((u) => u.id !== user.id);
      },
      error: (error) => {
        console.error('Delete user error:', error);
        alert('Unable to delete user.');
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

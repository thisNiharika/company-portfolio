
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Role {
  id?: string;
  name: string;
  description: string;
  permissions?: string[];
}

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './roles.html',
  styleUrl: './roles.css'
})
export class RolesComponent {

  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'https://company-portfolio-api.onrender.com/roles';

  roles: Role[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<Role[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.roles = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Load roles error:', error);
        this.errorMessage = 'Unable to load roles.';
        this.isLoading = false;
      }
    });
  }

  addRole(): void {
    const name = prompt('Enter role name:');

    if (!name || !name.trim()) return;

    const description = prompt('Enter role description:') || '';

    const newRole: Role = {
      name: name.trim(),
      description: description.trim()
    };

    this.http.post<Role>(this.apiUrl, newRole).subscribe({
      next: () => {
        this.loadRoles();
      },
      error: (error) => {
        console.error('Add role error:', error);
        alert('Unable to add role.');
      }
    });
  }

  editRole(role: Role): void {
    const newName = prompt('Edit role name:', role.name);

    if (!newName || !newName.trim()) return;

    const newDescription = prompt(
      'Edit role description:',
      role.description
    );

    const updatedRole: Partial<Role> = {
      name: newName.trim(),
      description: newDescription?.trim() ?? role.description
    };

    this.http.patch(`${this.apiUrl}/${role.id}`, updatedRole).subscribe({
      next: () => this.loadRoles(),
      error: (error) => {
        console.error('Edit role error:', error);
        alert('Unable to update role.');
      }
    });
  }

  deleteRole(role: Role): void {
    const confirmed = confirm(
      `Are you sure you want to delete the "${role.name}" role?`
    );

    if (!confirmed) return;

    this.http.delete(`${this.apiUrl}/${role.id}`).subscribe({
      next: () => {
        this.roles = this.roles.filter(r => r.id !== role.id);
      },
      error: (error) => {
        console.error('Delete role error:', error);
        alert('Unable to delete role.');
      }
    });
  }

  backToUsers(): void {
    this.router.navigate(['/admin/users']);
  }
}

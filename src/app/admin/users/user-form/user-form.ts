
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

interface User {
  id?: string;
  name: string;
  username: string;
//   email: string;
  role: string;
  status: string;
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css'
})
export class UserFormComponent implements OnInit {

  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private apiUrl = 'https://company-portfolio-api.onrender.com/users';

  isEditMode = false;
  isLoading = false;
  isSaving = false;
  userId: string | null = null;
  errorMessage = '';

  userForm = this.fb.group({
    name: ['', Validators.required],
    username: ['', Validators.required],
    // email: ['', [Validators.required, Validators.email]],
    password: [''],
    role: ['user', Validators.required],
    status: ['active', Validators.required]
  });

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');

    if (this.userId) {
      this.isEditMode = true;
      this.loadUser();
      this.userForm.controls.password.clearValidators();
    } else {
      this.userForm.controls.password.setValidators([
        Validators.required,
        Validators.minLength(8)
      ]);
    }

    this.userForm.controls.password.updateValueAndValidity();
  }

  loadUser(): void {
    if (!this.userId) return;

    this.isLoading = true;

    this.http.get<User>(`${this.apiUrl}/${this.userId}`).subscribe({
      next: (user) => {
        this.userForm.patchValue({
          name: user.name,
          username: user.username,
        //   email: user.email,
          role: user.role,
          status: user.status
        });

        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load user details.';
        this.isLoading = false;
      }
    });
  }

  saveUser(): void {
    this.errorMessage = '';

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;

    const formData = { ...this.userForm.getRawValue() };

    if (this.isEditMode && !formData.password) {
      delete (formData as any).password;
    }

    const request = this.isEditMode
      ? this.http.patch(`${this.apiUrl}/${this.userId}`, formData)
      : this.http.post(this.apiUrl, formData);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/admin/users']);
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error?.error?.message || 'Unable to save user. Please try again.';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/users']);
  }
}

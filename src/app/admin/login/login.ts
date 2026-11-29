import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  username = '';
  password = '';
  errorMessage = '';
  isSubmitting = false;

  constructor() {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/admin/projects']);
    }
  }

  submitLogin(): void {
    if (this.isSubmitting) {
      return;
    }

    this.errorMessage = '';

    if (!this.username.trim() || !this.password) {
      this.errorMessage = 'Enter your admin email and password.';
      return;
    }

    this.isSubmitting = true;

    this.authService
      .login(
        this.username.trim(),
        this.password
      )
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl');

          const destination =
            returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
              ? returnUrl
              : '/admin/projects';

          void this.router.navigateByUrl(destination);
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 0) {
            this.errorMessage =
              'Unable to connect to the server. Please try again.';
            return;
          }

          this.errorMessage = 'The username or password is incorrect.';
        },
    });
  }
}

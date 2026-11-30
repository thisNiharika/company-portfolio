
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly TOKEN_KEY = 'portfolio_access_token';

  readonly isAuthenticated = signal<boolean>(
    !!localStorage.getItem(this.TOKEN_KEY)
  );

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      'https://company-portfolio-api.onrender.com/auth/login',
      { username, password }
    ).pipe(
      tap(response => {
        localStorage.setItem(
          this.TOKEN_KEY,
          response.accessToken
        );

        this.isAuthenticated.set(true);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.isAuthenticated.set(false);

    this.router.navigate(['/admin/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}


import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { API_BASE_URL, AUTH_TOKEN_KEY } from './auth.constants';
import { UserRole } from '../models/user';

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

interface JwtPayload {
  sub?: string;
  username?: string;
  role?: UserRole;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly isAuthenticated = signal<boolean>(
    typeof localStorage !== 'undefined' &&
    !!localStorage.getItem(AUTH_TOKEN_KEY)
  );

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(
        `${API_BASE_URL}/auth/login`,
        { username, password }
      )
      .pipe(
        tap(response => {
          localStorage.setItem(
            AUTH_TOKEN_KEY,
            response.accessToken
          );

          this.isAuthenticated.set(true);
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  /**
   * Read the current role from the JWT for frontend display.
   * The backend remains responsible for enforcing permissions.
   */
  getCurrentRole(): UserRole | null {
    const payload = this.getTokenPayload();
    const role = payload?.role;

    if (
      role === 'admin' ||
      role === 'editor' ||
      role === 'viewer'
    ) {
      return role;
    }

    return null;
  }

  getCurrentUsername(): string | null {
    return this.getTokenPayload()?.username ?? null;
  }

  private getTokenPayload(): JwtPayload | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');

      if (parts.length !== 3) {
        return null;
      }

      const base64 = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const binary = atob(base64);

      const decoded = decodeURIComponent(
        Array.from(binary)
          .map(character =>
            '%' +
            character
              .charCodeAt(0)
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
      );

      return JSON.parse(decoded) as JwtPayload;
    } catch {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    this.isAuthenticated.set(false);

    void this.router.navigate(['/admin/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

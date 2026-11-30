
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { API_BASE_URL } from '../auth/auth.constants';

import {
  User,
  UserRole,
  CreateUserPayload,
  UpdateUserPayload
} from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/users`;

  private normalizeUser(raw: any): User {
    return {
      ...raw,
      id: String(raw._id ?? raw.id),
      role: raw.role as UserRole,
      isActive: Boolean(raw.isActive)
    };
  }

  // GET ALL USERS
  getUsers(): Observable<User[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(users => users.map(user => this.normalizeUser(user)))
    );
  }

  // GET USER BY ID
  getUserById(id: string): Observable<User> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(user => this.normalizeUser(user))
    );
  }

  // CREATE USER
  createUser(payload: CreateUserPayload): Observable<User> {
    return this.http.post<any>(this.apiUrl, payload).pipe(
      map(user => this.normalizeUser(user))
    );
  }

  // UPDATE USER
  updateUser(
    id: string,
    payload: UpdateUserPayload
  ): Observable<User> {
    return this.http.patch<any>(
      `${this.apiUrl}/${id}`,
      payload
    ).pipe(
      map(user => this.normalizeUser(user))
    );
  }

  // DELETE USER
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

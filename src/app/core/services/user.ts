import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  User,
  CreateUserPayload,
  UpdateUserPayload
} from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'https://company-portfolio-api.onrender.com/users';

  // ----------------------------------------
  // GET ALL USERS
  // ----------------------------------------

  getUsers(): Observable<User[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(users =>
        users.map(user => ({
          ...user,
          id: user._id ?? user.id
        }))
      )
    );
  }

  // ----------------------------------------
  // GET USER BY ID
  // ----------------------------------------

  getUserById(id: string): Observable<User> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(user => ({
        ...user,
        id: user._id ?? user.id
      }))
    );
  }

  // ----------------------------------------
  // CREATE USER
  // ----------------------------------------

  createUser(payload: CreateUserPayload): Observable<User> {
    return this.http.post<any>(this.apiUrl, payload).pipe(
      map(user => ({
        ...user,
        id: user._id ?? user.id
      }))
    );
  }

  // ----------------------------------------
  // UPDATE USER
  // ----------------------------------------

  updateUser(
    id: string,
    payload: UpdateUserPayload
  ): Observable<User> {
    return this.http.patch<any>(
      `${this.apiUrl}/${id}`,
      payload
    ).pipe(
      map(user => ({
        ...user,
        id: user._id ?? user.id
      }))
    );
  }

  // ----------------------------------------
  // DELETE USER
  // ----------------------------------------

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
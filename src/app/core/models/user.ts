
export type UserRole = 'admin' | 'editor' | 'viewer';

export interface UserDefaultFilters {
  years: number[];
  domains: string[];
  clients: string[];
  locations: string[];
  technologies: string[];
}

export interface User {
  id: string;
  _id?: string;
  username: string;
  role: UserRole;
  isActive: boolean;
  defaultFilters?: UserDefaultFilters;
  expiryDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  defaultFilters?: UserDefaultFilters;
  expiryDate?: string | null;
}

export interface UpdateUserPayload {
  username?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
  defaultFilters?: UserDefaultFilters;
  expiryDate?: string | null;
}

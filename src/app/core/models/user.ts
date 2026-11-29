export interface UserDefaultFilters {
  year: number[];
  domain: string[];
  client: string[];
  geoScope: string[];
  technology: string[];
}

export interface Role {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  permissions?: string[];
  isActive?: boolean;
}

export interface User {
  id: string;
  _id?: string;
  name: string;
  username: string;
  role: Role | string;
  isActive: boolean;
  defaultFilters?: UserDefaultFilters;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserPayload {
  name: string;
  username: string;
  password: string;
  role: string;
  isActive: boolean;
  defaultFilters?: UserDefaultFilters;
}

export interface UpdateUserPayload {
  name?: string;
  username?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
  defaultFilters?: UserDefaultFilters;
}
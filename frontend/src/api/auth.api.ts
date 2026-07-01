import { post, get } from './client';
import type { User } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export const authApi = {
  login: (data: LoginPayload) => post<AuthResponse>('/auth/login', data),
  register: (data: RegisterPayload) => post<AuthResponse>('/auth/register', data),
  me: () => get<User>('/auth/me'),
  logout: () => post<void>('/auth/logout'),
};

// src/services/api/authApi.ts
// Auth API types and functions (login/register via API Gateway)

import { apiClient } from "./axiosInstance";

// Supported user roles in the application.
export type UserRole = "ADMIN" | "USER";

// Basic authenticated user information returned by the backend.
export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role?: UserRole;
};

// Payload sent when a user tries to log in.
export type LoginPayload = {
  email: string;
  password: string;
};

// Payload sent when a new user registers.
export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

// Response returned after a successful login request.
export type LoginResponse = {
  token: string;
  user: AuthUser;
};

// Login via API Gateway -> User Service
export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("/api/v1/auth/login", payload);
  return res.data;
}

// Register via API Gateway -> User Service
export async function register(payload: RegisterPayload): Promise<AuthUser> {
  const res = await apiClient.post<AuthUser>("/api/v1/auth/register", payload);
  return res.data;
}
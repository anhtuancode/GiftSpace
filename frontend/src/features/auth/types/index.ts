export type AuthProvider = "EMAIL" | "GOOGLE" | "GITHUB";
export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string | null;
  phone?: string | null;
  avatar?: string | null;
  provider: AuthProvider;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface BackendLoginResponse {
  status: "success" | "error";
  statusCode: number;
  method: string;
  path: string;
  data: LoginResponseData;
  message?: string;
  doc?: string;
  datetime?: string;
}

export interface AuthState {
  success?: boolean;
  message?: string;
  user?: User;
}
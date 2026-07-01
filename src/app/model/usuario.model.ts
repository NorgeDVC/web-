export interface Usuario {
  id?: string;
  nombre: string;
  email: string;
  password?: string;
}

export interface AuthResponse {
  msg: string;
  token: string;
  usuario: Usuario;
}

export interface VerifyResponse {
  msg: string;
  token?: string;
  usuario?: Usuario;
  requiresOtp?: boolean;
  email?: string;
}

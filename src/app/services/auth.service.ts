// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Usuario, AuthResponse } from '../../app/model/usuario.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private tempEmail: string | null = null;

  constructor(private http: HttpClient) {
    const storedUser = localStorage.getItem('usuario');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  // 1. Registro
  register(usuario: Usuario): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, usuario).pipe(
      tap((res: any) => {
        // Guardamos el email para usarlo en verificación
        if (res.email) {
          this.tempEmail = res.email;
        }
      })
    );
  }

  // 2. Verificar OTP de registro
  verifyRegister(email: string, otp: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-register`, { email, otp }).pipe(
      tap(res => this.guardarSesion(res))
    );
  }

  // 3. Login (solo contraseña)
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res: any) => {
        if (res.requiresOtp) {
          this.tempEmail = res.email;
        }
      })
    );
  }

  // 4. Verificar OTP de login
  verifyLogin(email: string, otp: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-login`, { email, otp }).pipe(
      tap(res => this.guardarSesion(res))
    );
  }

  private guardarSesion(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    localStorage.setItem('usuario', JSON.stringify(res.usuario));
    this.currentUserSubject.next(res.usuario);
    this.tempEmail = null;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.currentUserSubject.next(null);
    this.tempEmail = null;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getTempEmail(): string | null {
    return this.tempEmail;
  }

  // Método para limpiar el email temporal (por si se usa)
  clearTempEmail() {
    this.tempEmail = null;
  }
}

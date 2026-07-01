// src/app/components/login/login.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    const { email, password } = this.loginForm.value;
    this.errorMsg = '';

    this.authService.login(email, password).subscribe({
      next: (res) => {
        if (res.requiresOtp) {
          // Redirigir a verificación de login con el OTP si está disponible (desarrollo)
          this.router.navigate(['/verify-login'], { state: { email: res.email, otp: res.otp } });
        }
        // Si el login devuelve token directamente (no debería en nuestro flujo)
        // pero por si acaso
      },
      error: (err) => {
        const msg = err.error?.msg || 'Error en login';
        this.errorMsg = msg;
        // Si el error es "Primero verifica tu cuenta", redirigir a verificación de registro
        if (msg.includes('verifica tu cuenta')) {
          // Redirigir a verificación de registro con el email
          this.router.navigate(['/verify-register'], { state: { email: email } });
        }
        console.error('Error en login:', err);
      }
    });
  }
}

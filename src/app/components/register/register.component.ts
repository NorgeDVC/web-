// src/app/components/register/register.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMsg = '';
  successMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.registerForm.invalid) return;
    const { nombre, email, password } = this.registerForm.value;
    this.errorMsg = '';
    this.successMsg = '';

    this.authService.register({ nombre, email, password }).subscribe({
      next: (res) => {
        this.successMsg = 'Registro exitoso. Revisa tu correo (o consola) para el OTP.';
        // Redirigir a verificación con el email y OTP si está disponible (desarrollo)
        this.router.navigate(['/verify-register'], { state: { email: res.email, otp: res.otp } });
      },
      error: (err) => {
        this.errorMsg = err.error?.msg || 'Error al registrar';
        console.error('Error en registro:', err);
      }
    });
  }
}

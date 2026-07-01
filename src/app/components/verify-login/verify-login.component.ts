import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container">
      <h2>Autenticación de dos factores</h2>
      <p>Ingresa el código OTP enviado a <strong>{{ email }}</strong></p>
      
      <!-- Mostrar OTP en desarrollo -->
      <div *ngIf="devOtp" class="alert alert-info" style="background: #e3f2fd; border: 1px solid #90caf9; padding: 12px; margin: 15px 0; border-radius: 4px;">
        <strong>🔧 Modo Desarrollo:</strong><br>
        Tu código OTP es: <span style="font-size: 20px; font-weight: bold; letter-spacing: 3px;">{{ devOtp }}</span>
      </div>

      <div class="form-group">
        <input type="text" maxlength="6" class="form-control" placeholder="Código OTP" [(ngModel)]="otp">
      </div>
      <button class="btn btn-success" (click)="verify()" [disabled]="otp.length < 6">Validar y Entrar</button>
      <p class="text-danger mt-2">{{ errorMsg }}</p>
      <p><a routerLink="/login">Volver al login</a></p>
    </div>
  `,
  styles: []
})
export class VerifyLoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  otp = '';
  devOtp = ''; // Para mostrar en desarrollo
  errorMsg = '';

  constructor() {
    const navigation = this.router.getCurrentNavigation();
    this.email = navigation?.extras?.state?.['email'] || this.authService.getTempEmail() || '';
    this.devOtp = navigation?.extras?.state?.['otp'] || ''; // Obtener OTP de desarrollo
    if (!this.email) {
      this.router.navigate(['/login']);
    }
  }

  verify() {
    this.authService.verifyLogin(this.email, this.otp).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMsg = err.error?.msg || 'Código inválido o expirado';
      }
    });
  }
}

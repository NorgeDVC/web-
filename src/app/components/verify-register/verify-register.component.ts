// src/app/components/verify-register/verify-register.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container">
      <h2>Verifica tu cuenta</h2>
      <p>Ingresa el código de 6 dígitos enviado a <strong>{{ email }}</strong></p>
      
      <!-- Mostrar OTP en desarrollo -->
      <div *ngIf="devOtp" class="alert alert-info" style="background: #e3f2fd; border: 1px solid #90caf9; padding: 12px; margin: 15px 0; border-radius: 4px;">
        <strong>🔧 Modo Desarrollo:</strong><br>
        Tu código OTP es: <span style="font-size: 20px; font-weight: bold; letter-spacing: 3px;">{{ devOtp }}</span>
      </div>

      <input type="text" maxlength="6" placeholder="Código OTP" [(ngModel)]="otp">
      <button (click)="verify()" [disabled]="!otp">Verificar</button>
      <button (click)="reenviarOTP()" style="margin-left:10px;">Reenviar OTP</button>
      <p style="color:red" *ngIf="errorMsg">{{ errorMsg }}</p>
      <p style="color:green" *ngIf="successMsg">{{ successMsg }}</p>
      <p><a routerLink="/login">Volver a login</a></p>
    </div>
  `
})
export class VerifyRegisterComponent {
  email = '';
  otp = '';
  devOtp = ''; // Para mostrar en desarrollo
  errorMsg = '';
  successMsg = '';

  constructor(private authService: AuthService, private router: Router) {
    // Intentar obtener el email del estado de navegación o del servicio
    this.email = history.state?.email || this.authService.getTempEmail() || '';
    this.devOtp = history.state?.otp || ''; // Obtener OTP de desarrollo
    if (!this.email) {
      // Si no hay email, redirigir a registro
      this.router.navigate(['/register']);
    }
  }

  verify() {
    this.errorMsg = '';
    this.successMsg = '';
    this.authService.verifyRegister(this.email, this.otp).subscribe({
      next: (res) => {
        this.successMsg = '¡Cuenta verificada! Redirigiendo...';
        setTimeout(() => this.router.navigate(['/dashboard']), 1500);
      },
      error: (err) => {
        this.errorMsg = err.error?.msg || 'Código inválido o expirado';
      }
    });
  }

  // Opcional: reenviar OTP (necesitas implementar en backend)
  reenviarOTP() {
    // Para simplificar, llamamos al registro de nuevo? Mejor hacer un endpoint /resend-otp
    // Por ahora, mostramos mensaje.
    this.errorMsg = '';
    this.successMsg = 'Reenviando OTP... Revisa la consola del backend.';
    // Aquí podrías llamar a un endpoint /resend-otp con el email
    // Como no lo tenemos, avisamos.
    // Si quieres implementarlo, avísame y te doy el código.
  }
}

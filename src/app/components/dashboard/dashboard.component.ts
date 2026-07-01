import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../model/usuario.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mt-4">
      <h2>Bienvenido, {{ usuario?.nombre }}</h2>
      <p><strong>Email:</strong> {{ usuario?.email }}</p>
      <p>✅ Has accedido a una ruta protegida exitosamente.</p>
      <button class="btn btn-danger" (click)="logout()">Cerrar Sesión</button>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  usuario: Usuario | null = null;

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => this.usuario = user);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

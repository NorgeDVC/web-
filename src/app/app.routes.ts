// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { VerifyRegisterComponent } from './components/verify-register/verify-register.component';
import { VerifyLoginComponent } from './components/verify-login/verify-login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'verify-register', component: VerifyRegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'verify-login', component: VerifyLoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];

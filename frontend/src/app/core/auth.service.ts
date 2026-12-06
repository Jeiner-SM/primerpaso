import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from './config';
import { AuthResponse, RegistroEmpresa, RegistroEstudiante, Rol, SessionUser } from './models';

const TOKEN_KEY = 'pp_token';
const USER_KEY = 'pp_user';

/** Maneja la sesion: guarda el JWT en localStorage y expone el usuario actual como signal. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _user = signal<SessionUser | null>(this.leerUsuario());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }

  /** True solo si hay token Y no ha expirado (se lee el claim "exp" del JWT). */
  isAuthenticated(): boolean {
    const t = this.token;
    if (!t || !this._user()) return false;
    if (this.expirado(t)) { this.limpiar(); return false; }
    return true;
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }).pipe(tap(r => this.guardar(r)));
  }

  registrarEstudiante(body: RegistroEstudiante): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register/estudiante`, body).pipe(tap(r => this.guardar(r)));
  }

  registrarEmpresa(data: RegistroEmpresa, logo: File | null): Observable<AuthResponse> {
    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    if (logo) fd.append('logo', logo);
    return this.http.post<AuthResponse>(`${API_URL}/auth/register/empresa`, fd).pipe(tap(r => this.guardar(r)));
  }

  logout(): void {
    this.limpiar();
    this.router.navigateByUrl('/');
  }

  /** Ruta del dashboard que corresponde a cada rol. */
  homeFor(rol: Rol | undefined = this._user()?.rol): string {
    switch (rol) {
      case 'ROLE_ESTUDIANTE': return '/estudiante/dashboard';
      case 'ROLE_EMPRESA': return '/empresa/dashboard';
      case 'ROLE_ADMIN': return '/admin/dashboard';
      default: return '/login';
    }
  }

  hasRole(roles: Rol[]): boolean {
    const u = this._user();
    return !!u && roles.includes(u.rol);
  }

  private guardar(r: AuthResponse): void {
    if (!r.token) return;
    localStorage.setItem(TOKEN_KEY, r.token);
    const u: SessionUser = { id: r.id, email: r.email, nombre: r.nombre, rol: r.rol };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    this._user.set(u);
  }

  private limpiar(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
  }

  private leerUsuario(): SessionUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch { return null; }
  }

  private expirado(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
    } catch { return true; }
  }
}

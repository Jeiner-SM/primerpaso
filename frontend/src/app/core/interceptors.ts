import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_URL } from './config';
import { ToastService } from './toast.service';

/** Adjunta "Authorization: Bearer <jwt>" a cada peticion dirigida a nuestra API (nunca a terceros). */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token;
  if (token && req.url.startsWith(API_URL)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};

/** 401 con sesion activa = token vencido o cuenta bloqueada: se cierra sesion. Tambien avisa si no hay conexion. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const esLogin = req.url.endsWith('/auth/login');
      if (err.status === 401 && !esLogin && auth.isLoggedIn()) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { expirada: 1 } });
      } else if (err.status === 0) {
        toast.error('No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.');
      }
      return throwError(() => err);
    }),
  );
};

/** Extrae el mensaje legible de cualquier error HTTP del backend. */
export function mensajeError(err: unknown, porDefecto = 'Ocurrió un error. Inténtalo nuevamente.'): string {
  const e = err as HttpErrorResponse;
  if (e?.error instanceof Blob) return porDefecto;
  const errores = e?.error?.errores as Record<string, string> | undefined;
  if (errores) return Object.values(errores).join(' · ');
  return e?.error?.mensaje ?? porDefecto;
}

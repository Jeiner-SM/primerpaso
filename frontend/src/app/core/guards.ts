import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Rol } from './models';

/** Nadie entra a rutas privadas sin sesion valida: se envia a /login recordando la ruta pedida. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isAuthenticated()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Ruta publica (landing, login, registro): si ya hay sesion, se redirige al dashboard del rol. */
export const publicGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? inject(Router).createUrlTree([auth.homeFor()]) : true;
};

/** Valida el rol declarado en route.data['roles']. Un estudiante nunca puede abrir rutas de empresa o admin. */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as Rol[];
  if (!auth.isAuthenticated()) return router.createUrlTree(['/login']);
  return auth.hasRole(roles) ? true : router.createUrlTree(['/forbidden']);
};

/** /dashboard manda a cada usuario a su panel segun el rol. */
export const dashboardRedirectGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return inject(Router).createUrlTree([auth.homeFor()]);
};

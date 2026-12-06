import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  template: `
    <div class="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p class="text-5xl font-semibold text-gray-300">403</p>
      <h1 class="mt-3 text-xl font-semibold text-gray-900">No tienes acceso a esta sección</h1>
      <p class="mt-1 text-sm text-gray-500">Tu rol no permite abrir esta página.</p>
      <a [routerLink]="destino()" class="btn-primary mt-6">Volver a mi panel</a>
    </div>`,
})
export class ForbiddenComponent {
  private auth = inject(AuthService);
  destino = () => (this.auth.isAuthenticated() ? this.auth.homeFor() : '/');
}

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p class="text-5xl font-semibold text-gray-300">404</p>
      <h1 class="mt-3 text-xl font-semibold text-gray-900">Página no encontrada</h1>
      <p class="mt-1 text-sm text-gray-500">La dirección que buscas no existe.</p>
      <a [routerLink]="destino()" class="btn-primary mt-6">Ir al inicio</a>
    </div>`,
})
export class NotFoundComponent {
  private auth = inject(AuthService);
  destino = () => (this.auth.isAuthenticated() ? this.auth.homeFor() : '/');
}

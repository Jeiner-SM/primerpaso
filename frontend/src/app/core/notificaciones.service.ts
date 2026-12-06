import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Notificacion } from './models';

/** Estado compartido de la campana de notificaciones. */
@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private api = inject(ApiService);
  readonly noLeidas = signal(0);
  readonly ultimas = signal<Notificacion[]>([]);

  refrescar() {
    this.api.noLeidas().subscribe({ next: r => this.noLeidas.set(r.cantidad), error: () => {} });
  }

  cargarUltimas() {
    this.api.notificaciones().subscribe({ next: l => this.ultimas.set(l.slice(0, 6)), error: () => {} });
  }
}

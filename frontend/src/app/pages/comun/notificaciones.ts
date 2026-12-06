import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Notificacion } from '../../core/models';
import { NotificacionesService } from '../../core/notificaciones.service';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

const ICONO: Record<string, string> = { SOLUCION: 'send', EVALUACION: 'check', ENTREVISTA: 'calendar', CERTIFICADO: 'award', LOGRO: 'medal', VERIFICACION: 'verified', BIENVENIDA: 'star' };

@Component({
  selector: 'app-notificaciones-page',
  imports: [DatePipe, RouterLink, IconComponent, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Notificaciones" subtitulo="Novedades sobre tus retos, evaluaciones, entrevistas y certificados.">
      <button type="button" class="btn-outline" (click)="leerTodas()" [disabled]="!hayNoLeidas()">Marcar todas como leídas</button>
    </app-page-header>
    @if (!cargando() && lista().length === 0) { <div class="mt-8"><app-vacio titulo="No tienes notificaciones" texto="Cuando haya novedades aparecerán aquí." icono="bell" /></div> }
    <ul class="card mt-6 divide-y divide-gray-100">
      @for (n of lista(); track n.id) {
        <li class="flex gap-4 p-5" [class.bg-emerald-50]="!n.leida">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700 ring-1 ring-gray-200"><app-icon [name]="icono(n.tipo)" [size]="19" /></span>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-gray-900">{{ n.titulo }} @if (!n.leida) { <span class="chip ml-1 border-emerald-200 bg-white text-emerald-800">Nueva</span> }</p>
            <p class="text-sm text-gray-700">{{ n.mensaje }}</p>
            <p class="mt-1 text-xs text-gray-500">{{ n.creadaEn | date: "d 'de' MMMM, HH:mm" }}</p>
          </div>
          <div class="flex shrink-0 flex-col items-end gap-2">
            @if (n.enlace) { <a [routerLink]="n.enlace" class="btn-outline px-3 py-1.5" (click)="leer(n)">Ver</a> }
            @if (!n.leida) { <button type="button" class="text-xs font-medium text-emerald-800 hover:underline" (click)="leer(n)">Marcar leída</button> }
          </div>
        </li>
      }
    </ul>`,
})
export class NotificacionesPageComponent implements OnInit {
  private api = inject(ApiService);
  private servicio = inject(NotificacionesService);
  lista = signal<Notificacion[]>([]);
  cargando = signal(true);
  icono = (t: string) => ICONO[t] ?? 'bell';
  hayNoLeidas = () => this.lista().some(n => !n.leida);

  ngOnInit() { this.api.notificaciones().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }

  leer(n: Notificacion) {
    if (n.leida) return;
    this.api.marcarLeida(n.id).subscribe(() => { this.lista.update(l => l.map(x => (x.id === n.id ? { ...x, leida: true } : x))); this.servicio.refrescar(); });
  }
  leerTodas() { this.api.leerTodas().subscribe(() => { this.lista.update(l => l.map(x => ({ ...x, leida: true }))); this.servicio.refrescar(); }); }
}

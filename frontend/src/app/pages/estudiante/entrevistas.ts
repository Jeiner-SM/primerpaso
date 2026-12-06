import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Entrevista } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-entrevistas-estudiante',
  imports: [DatePipe, FormsModule, RouterLink, EstadoBadgeComponent, IconComponent, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Entrevistas" subtitulo="Invitaciones directas de empresas que aprobaron tus soluciones (Fast-Track)." />
    @if (!cargando() && lista().length === 0) { <div class="mt-8"><app-vacio titulo="Aún no tienes entrevistas" texto="Cuando una empresa apruebe tu solución, podrá invitarte a una entrevista." icono="calendar"><a routerLink="/estudiante/retos" class="btn-primary">Resolver un reto</a></app-vacio></div> }

    @if (pendientes().length) {
      <section class="mt-8" aria-labelledby="h-pend"><h2 id="h-pend" class="text-lg font-semibold text-gray-900">Por responder</h2>
        <div class="mt-3 space-y-4">
          @for (e of pendientes(); track e.id) {
            <article class="card border-amber-200 p-5">
              <div class="flex flex-wrap items-start justify-between gap-3"><div><p class="text-lg font-semibold text-gray-900">{{ e.empresaNombre }}</p><p class="text-sm text-gray-600">Por tu solución a «{{ e.retoTitulo }}»</p></div><app-estado-badge [estado]="e.estado" /></div>
              <p class="mt-3 flex items-center gap-2 text-gray-800"><app-icon name="calendar" [size]="18" /> <span class="font-medium">{{ e.fechaHora | date: "EEEE d 'de' MMMM, HH:mm" }}</span></p>
              <p class="mt-1 flex items-center gap-2 text-gray-800"><app-icon [name]="e.modalidad === 'VIRTUAL' ? 'video' : 'pin'" [size]="18" /> {{ e.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial' }}: {{ e.lugarOEnlace }}</p>
              @if (e.mensaje) { <p class="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800">{{ e.mensaje }}</p> }
              <label class="label mt-4" [for]="'nota' + e.id">Nota para la empresa (opcional)</label>
              <textarea [id]="'nota' + e.id" rows="2" class="input" maxlength="500" [(ngModel)]="notas[e.id]"></textarea>
              <div class="mt-3 flex gap-3"><button type="button" class="btn-primary" (click)="responder(e, true)">Confirmar asistencia</button><button type="button" class="btn-danger" (click)="responder(e, false)">Declinar</button></div>
            </article>
          }
        </div></section>
    }

    @if (resto().length) {
      <section class="mt-8" aria-labelledby="h-otras"><h2 id="h-otras" class="text-lg font-semibold text-gray-900">Agenda e historial</h2>
        <ul class="card mt-3 divide-y divide-gray-100">
          @for (e of resto(); track e.id) {
            <li class="flex flex-wrap items-center justify-between gap-3 p-5">
              <div><p class="font-semibold text-gray-900">{{ e.empresaNombre }} · {{ e.retoTitulo }}</p>
                <p class="text-sm text-gray-600">{{ e.fechaHora | date: "EEEE d 'de' MMMM, HH:mm" }} · {{ e.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial' }}</p>
                @if (e.estado === 'CONFIRMADA') { <p class="mt-1 text-sm text-emerald-800">@if (esEnlace(e.lugarOEnlace)) { <a [href]="e.lugarOEnlace" target="_blank" rel="noopener noreferrer" class="font-medium underline">Abrir enlace de la reunión</a> } @else { {{ e.lugarOEnlace }} }</p> }</div>
              <app-estado-badge [estado]="e.estado" />
            </li>
          }
        </ul></section>
    }`,
})
export class EntrevistasEstudianteComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Entrevista[]>([]);
  cargando = signal(true);
  notas: Record<number, string> = {};
  pendientes = computed(() => this.lista().filter(e => e.estado === 'PROPUESTA'));
  resto = computed(() => this.lista().filter(e => e.estado !== 'PROPUESTA'));
  esEnlace = (s: string) => /^https?:\/\//i.test(s);

  ngOnInit() { this.api.entrevistasEstudiante().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }

  responder(e: Entrevista, acepta: boolean) {
    this.api.responderEntrevista(e.id, acepta, this.notas[e.id] ?? '').subscribe({
      next: n => { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); this.toast.ok(acepta ? 'Entrevista confirmada' : 'Entrevista declinada'); },
      error: err => this.toast.error(mensajeError(err)),
    });
  }
}

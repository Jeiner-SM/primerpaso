import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Postulacion } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent, PuntajeComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-mis-postulaciones',
  imports: [DatePipe, RouterLink, EstadoBadgeComponent, PageHeaderComponent, VacioComponent, PuntajeComponent, IconComponent],
  template: `
    <app-page-header titulo="Mis soluciones" subtitulo="Historial de los retos que has resuelto y el feedback recibido." />
    <div class="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por estado">
      @for (f of filtros; track f.v) {
        <button type="button" role="tab" [attr.aria-selected]="filtro() === f.v" class="rounded-full border px-4 py-1.5 text-sm font-medium"
                [class]="filtro() === f.v ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'" (click)="filtro.set(f.v)">{{ f.t }} ({{ cuenta(f.v) }})</button>
      }
    </div>

    @if (!cargando() && lista().length === 0) { <div class="mt-6"><app-vacio titulo="Aún no has enviado soluciones" texto="Resuelve tu primer reto y empieza a construir tu Nuevo CV." icono="send"><a routerLink="/estudiante/retos" class="btn-primary">Explorar retos</a></app-vacio></div> }
    <div class="mt-6 space-y-4">
      @for (p of visibles(); track p.id) {
        <article class="card p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div><a [routerLink]="['/estudiante/retos', p.retoId]" class="text-lg font-semibold text-gray-900 hover:underline">{{ p.retoTitulo }}</a>
              <p class="text-sm text-gray-600">{{ p.empresaNombre }} · enviada el {{ p.enviadoEn | date: "d 'de' MMMM y" }}</p></div>
            <div class="flex items-center gap-2">@if (p.puntaje !== null) { <app-puntaje [valor]="p.puntaje" /> }<app-estado-badge [estado]="p.estado" /></div>
          </div>
          @if (p.feedback) { <p class="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800"><span class="font-semibold">Feedback: </span>{{ p.feedback }}</p> }
          <div class="mt-3 flex flex-wrap gap-2">
            <button type="button" class="btn-outline" (click)="descargar(p)"><app-icon name="download" [size]="17" /> {{ p.archivoNombre }}</button>
            @if (p.certificadoCodigo) { <a routerLink="/estudiante/certificados" class="btn-outline"><app-icon name="award" [size]="17" /> Certificado</a> }
            @if (p.entrevista) { <a routerLink="/estudiante/entrevistas" class="btn-outline"><app-icon name="calendar" [size]="17" /> Entrevista</a> }
          </div>
        </article>
      }
    </div>`,
})
export class MisPostulacionesComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Postulacion[]>([]);
  cargando = signal(true);
  filtro = signal('TODAS');
  filtros = [{ v: 'TODAS', t: 'Todas' }, { v: 'ENVIADA', t: 'En revisión' }, { v: 'PRESELECCIONADA', t: 'Preseleccionadas' }, { v: 'APROBADA', t: 'Aprobadas' }, { v: 'RECHAZADA', t: 'No aprobadas' }];
  visibles = computed(() => (this.filtro() === 'TODAS' ? this.lista() : this.lista().filter(p => p.estado === this.filtro())));
  cuenta = (v: string) => (v === 'TODAS' ? this.lista().length : this.lista().filter(p => p.estado === v).length);

  ngOnInit() { this.api.misPostulaciones().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  descargar(p: Postulacion) { this.api.descargarMiSolucion(p.id, p.archivoNombre).subscribe({ error: e => this.toast.error(mensajeError(e, 'No se pudo descargar.')) }); }
}

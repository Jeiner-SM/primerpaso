import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Entrevista } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-entrevistas-empresa',
  imports: [DatePipe, RouterLink, EstadoBadgeComponent, IconComponent, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Entrevistas" subtitulo="Agenda de entrevistas con candidatos aprobados." />
    <div class="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por estado">
      @for (f of filtros; track f.v) {
        <button type="button" role="tab" [attr.aria-selected]="filtro() === f.v" class="rounded-full border px-4 py-1.5 text-sm font-medium"
                [class]="filtro() === f.v ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'" (click)="filtro.set(f.v)">{{ f.t }}</button>
      }
    </div>
    @if (!cargando() && lista().length === 0) { <div class="mt-6"><app-vacio titulo="Aún no programaste entrevistas" texto="Aprueba una solución y programa la entrevista desde la pantalla de soluciones." icono="calendar"><a routerLink="/empresa/retos" class="btn-primary">Ir a mis retos</a></app-vacio></div> }
    <ul class="mt-6 space-y-4">
      @for (e of visibles(); track e.id) {
        <li class="card p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div><p class="text-lg font-semibold text-gray-900">{{ e.candidato }}</p><p class="text-sm text-gray-600">{{ e.retoTitulo }} · {{ e.codigoAnonimo }}</p></div><app-estado-badge [estado]="e.estado" />
          </div>
          <p class="mt-3 flex items-center gap-2 text-gray-800"><app-icon name="calendar" [size]="18" /> <span class="font-medium">{{ e.fechaHora | date: "EEEE d 'de' MMMM, HH:mm" }}</span></p>
          <p class="mt-1 flex items-center gap-2 text-gray-800"><app-icon [name]="e.modalidad === 'VIRTUAL' ? 'video' : 'pin'" [size]="18" /> {{ e.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial' }}: {{ e.lugarOEnlace }}</p>
          @if (e.respuesta) { <p class="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800"><span class="font-semibold">Respuesta del candidato: </span>{{ e.respuesta }}</p> }
          @if (e.estado === 'PROPUESTA' || e.estado === 'CONFIRMADA') {
            <div class="mt-4 flex flex-wrap gap-2">
              @if (e.estado === 'CONFIRMADA') { <button type="button" class="btn-primary" (click)="realizada(e)">Marcar como realizada</button> }
              <button type="button" class="btn-danger" (click)="cancelar(e)">Cancelar entrevista</button>
            </div>
          }
        </li>
      }
    </ul>`,
})
export class EntrevistasEmpresaComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Entrevista[]>([]);
  cargando = signal(true);
  filtro = signal('TODAS');
  filtros = [{ v: 'TODAS', t: 'Todas' }, { v: 'PROPUESTA', t: 'Propuestas' }, { v: 'CONFIRMADA', t: 'Confirmadas' }, { v: 'REALIZADA', t: 'Realizadas' }, { v: 'DECLINADA', t: 'Declinadas' }, { v: 'CANCELADA', t: 'Canceladas' }];
  visibles = computed(() => (this.filtro() === 'TODAS' ? this.lista() : this.lista().filter(e => e.estado === this.filtro())));

  ngOnInit() { this.api.entrevistasEmpresa().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  private actualizar(n: Entrevista) { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); }
  cancelar(e: Entrevista) { if (confirm('¿Cancelar esta entrevista? Se avisará al candidato.')) this.api.cancelarEntrevista(e.id).subscribe({ next: n => { this.actualizar(n); this.toast.ok('Entrevista cancelada'); }, error: x => this.toast.error(mensajeError(x)) }); }
  realizada(e: Entrevista) { this.api.entrevistaRealizada(e.id).subscribe({ next: n => { this.actualizar(n); this.toast.ok('Marcada como realizada'); }, error: x => this.toast.error(mensajeError(x)) }); }
}

import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CandidatoResumen } from '../../core/models';
import { IconComponent } from '../../shared/icons';
import { EstadoBadgeComponent, iniciales } from '../../shared/ui';
import { PageHeaderComponent, PuntajeComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-candidatos',
  imports: [DatePipe, FormsModule, RouterLink, IconComponent, EstadoBadgeComponent, PageHeaderComponent, PuntajeComponent, VacioComponent],
  template: `
    <app-page-header titulo="Banco de talento" subtitulo="Candidatos que aprobaron tus retos. Su identidad se reveló al aprobar su solución." />
    <div class="mt-6 max-w-md"><label class="sr-only" for="b">Buscar candidatos</label><input id="b" type="search" class="input" placeholder="Buscar por nombre, carrera o reto…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>

    @if (!cargando() && lista().length === 0) { <div class="mt-6"><app-vacio titulo="Aún no tienes candidatos aprobados" texto="Aprueba soluciones para construir tu banco de talento." icono="users" /></div> }
    <div class="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      @for (c of visibles(); track c.postulacionId) {
        <article class="card flex flex-col p-5">
          <div class="flex items-center gap-3">
            <span class="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 font-semibold text-white" aria-hidden="true">{{ ini(c.candidato.nombre) }}</span>
            <div class="min-w-0"><p class="truncate font-semibold text-gray-900">{{ c.candidato.nombre }}</p><p class="truncate text-sm text-gray-600">{{ c.candidato.carrera || 'Carrera no indicada' }}</p></div>
            @if (c.puntaje !== null) { <span class="ml-auto"><app-puntaje [valor]="c.puntaje" /></span> }
          </div>
          <p class="mt-4 text-sm text-gray-700">Aprobó «{{ c.retoTitulo }}»</p>
          <p class="text-xs text-gray-500">{{ c.candidato.ciudad ? c.candidato.ciudad + ' · ' : '' }}{{ c.evaluadoEn | date: "d MMM y" }} · {{ c.codigoAnonimo }}</p>
          <div class="mt-3 flex flex-wrap gap-2">
            @if (c.certificadoCodigo) { <span class="chip border-amber-200 bg-amber-50 text-amber-800"><app-icon name="award" [size]="12" />&nbsp;Certificado</span> }
            @if (c.entrevistaEstado) { <app-estado-badge [estado]="c.entrevistaEstado" /> }
          </div>
          <div class="mt-auto flex flex-wrap gap-2 pt-5"><a [href]="'mailto:' + c.candidato.email" class="btn-outline"><app-icon name="mail" [size]="16" /> Contactar</a><a [routerLink]="['/empresa/retos', c.retoId, 'soluciones']" class="btn-primary">Gestionar</a></div>
        </article>
      }
    </div>`,
})
export class CandidatosComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<CandidatoResumen[]>([]);
  cargando = signal(true);
  q = signal('');
  ini = iniciales;
  visibles = computed(() => { const t = this.q().trim().toLowerCase(); return this.lista().filter(c => !t || (c.candidato.nombre + ' ' + (c.candidato.carrera ?? '') + ' ' + c.retoTitulo).toLowerCase().includes(t)); });
  ngOnInit() { this.api.candidatos().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
}

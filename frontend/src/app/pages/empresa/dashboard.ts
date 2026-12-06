import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ActividadReciente, EmpresaStats, PerfilEmpresa, Reto } from '../../core/models';
import { IconComponent } from '../../shared/icons';
import { EstadoBadgeComponent } from '../../shared/ui';
import { BarrasComponent, PageHeaderComponent, StatComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-empresa-dashboard',
  imports: [RouterLink, DatePipe, EstadoBadgeComponent, PageHeaderComponent, StatComponent, BarrasComponent, VacioComponent, IconComponent],
  template: `
    <app-page-header [titulo]="'Panel de ' + (perfil()?.razonSocial ?? 'tu empresa')" subtitulo="Resumen de tus retos, evaluaciones y talento.">
      <a routerLink="/empresa/retos/nuevo" class="btn-primary"><app-icon name="plus" [size]="17" /> Crear reto</a>
    </app-page-header>

    @if (perfil() && !perfil()!.verificada) {
      <div class="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="note">
        <app-icon name="shield" [size]="20" /><p><strong>Tu empresa aún no está verificada.</strong> El equipo de PrimerPaso revisará tus datos; cuando lo haga, tus retos mostrarán la insignia de empresa verificada.</p>
      </div>
    }

    @if (s(); as st) {
      <section class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Indicadores">
        <app-stat etiqueta="Retos publicados" [valor]="st.retosPublicados" icono="briefcase" color="sky" [nota]="st.retosBorrador + ' borradores · ' + st.retosCerrados + ' cerrados'" />
        <app-stat etiqueta="Soluciones por evaluar" [valor]="st.pendientes" icono="clock" color="amber" />
        <app-stat etiqueta="Soluciones aprobadas" [valor]="st.aprobadas" icono="check" color="emerald" />
        <app-stat etiqueta="Certificados emitidos" [valor]="st.certificadosEmitidos" icono="award" color="violet" />
        <app-stat etiqueta="Entrevistas activas" [valor]="st.entrevistasPendientes" icono="calendar" color="rose" />
        <app-stat etiqueta="Puntaje promedio" [valor]="st.puntajePromedio !== null ? st.puntajePromedio.toFixed(0) + '/100' : '—'" icono="chart" color="gray" />
      </section>

      <div class="mt-8 grid gap-6 lg:grid-cols-3">
        <section class="card p-6" aria-labelledby="h-emb"><h2 id="h-emb" class="font-semibold text-gray-900">Embudo de evaluación</h2><p class="text-sm text-gray-600">{{ st.totalPostulaciones }} soluciones recibidas</p>
          <div class="mt-5"><app-barras [items]="embudo(st)" /></div></section>

        <section class="card lg:col-span-2" aria-labelledby="h-act">
          <div class="flex items-center justify-between border-b border-gray-100 p-5"><h2 id="h-act" class="font-semibold text-gray-900">Actividad reciente</h2><a routerLink="/empresa/retos" class="text-sm font-medium text-emerald-800 hover:underline">Ver mis retos</a></div>
          @if (actividad().length === 0) { <p class="p-8 text-center text-sm text-gray-600">Aún no recibes soluciones.</p> }
          <ul class="divide-y divide-gray-100">
            @for (a of actividad(); track a.postulacionId) {
              <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div class="min-w-0"><p class="truncate font-medium text-gray-900">{{ a.codigoAnonimo }} · {{ a.retoTitulo }}</p><p class="text-xs text-gray-500">{{ a.enviadoEn | date: "d 'de' MMM, HH:mm" }}</p></div>
                <div class="flex items-center gap-3"><app-estado-badge [estado]="a.estado" /><a [routerLink]="['/empresa/retos', a.retoId, 'soluciones']" class="btn-outline px-3 py-1.5">{{ a.estado === 'ENVIADA' ? 'Evaluar' : 'Ver' }}</a></div>
              </li>
            }
          </ul></section>
      </div>

      <section class="card mt-6" aria-labelledby="h-ret">
        <div class="flex items-center justify-between border-b border-gray-100 p-5"><h2 id="h-ret" class="font-semibold text-gray-900">Tus retos recientes</h2><a routerLink="/empresa/retos" class="text-sm font-medium text-emerald-800 hover:underline">Ver todos</a></div>
        @if (retos().length === 0) { <div class="p-6"><app-vacio titulo="Aún no creaste ningún reto" texto="Publica el primero y empieza a descubrir talento." icono="briefcase"><a routerLink="/empresa/retos/nuevo" class="btn-primary">Crear reto</a></app-vacio></div> }
        <ul class="divide-y divide-gray-100">
          @for (r of retos().slice(0, 5); track r.id) {
            <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div><p class="font-medium text-gray-900">{{ r.titulo }}</p><p class="text-sm text-gray-600">Cierra el {{ r.fechaLimite | date: "d 'de' MMMM" }} · {{ r.numPostulaciones }} soluciones</p></div>
              <div class="flex items-center gap-3"><app-estado-badge [estado]="r.estado" /><a [routerLink]="['/empresa/retos', r.id, 'soluciones']" class="btn-outline px-3 py-1.5">Soluciones</a></div>
            </li>
          }
        </ul></section>
    } @else { <p class="mt-10 text-center text-gray-500" role="status">Cargando panel…</p> }`,
})
export class EmpresaDashboardComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  s = signal<EmpresaStats | null>(null);
  retos = signal<Reto[]>([]);
  actividad = signal<ActividadReciente[]>([]);
  perfil = signal<PerfilEmpresa | null>(null);
  embudo = (s: EmpresaStats) => [{ etiqueta: 'Por evaluar', valor: s.pendientes }, { etiqueta: 'Preseleccionadas', valor: s.preseleccionadas }, { etiqueta: 'Aprobadas', valor: s.aprobadas }, { etiqueta: 'Rechazadas', valor: s.rechazadas }];

  ngOnInit() {
    this.api.statsEmpresa().subscribe(s => this.s.set(s));
    this.api.retosEmpresa().subscribe(r => this.retos.set(r));
    this.api.actividad().subscribe(a => this.actividad.set(a));
    this.api.perfilEmpresa().subscribe(p => this.perfil.set(p));
  }
}

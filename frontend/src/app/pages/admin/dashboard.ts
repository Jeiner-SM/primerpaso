import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AdminResumen, AdminStats } from '../../core/models';
import { BarrasComponent, PageHeaderComponent, StatComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, DatePipe, PageHeaderComponent, StatComponent, BarrasComponent],
  template: `
    <app-page-header titulo="Panel de administración" subtitulo="Resumen general de la plataforma." />
    @if (r(); as d) {
      <section class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores">
        <app-stat etiqueta="Empresas" [valor]="d.stats.totalEmpresas" icono="building" color="sky" [nota]="d.stats.empresasVerificadas + ' verificadas'" />
        <app-stat etiqueta="Estudiantes" [valor]="d.stats.totalEstudiantes" icono="users" color="emerald" />
        <app-stat etiqueta="Retos activos" [valor]="d.stats.retosActivos" icono="briefcase" color="violet" [nota]="d.stats.totalRetos + ' en total'" />
        <app-stat etiqueta="Soluciones enviadas" [valor]="d.stats.totalPostulaciones" icono="send" color="amber" />
        <app-stat etiqueta="Insignias otorgadas" [valor]="d.stats.insigniasOtorgadas" icono="shieldcheck" color="emerald" />
        <app-stat etiqueta="Logros desbloqueados" [valor]="d.stats.logrosOtorgados" icono="medal" color="rose" />
        <app-stat etiqueta="Certificados emitidos" [valor]="d.stats.certificadosEmitidos" icono="award" color="amber" />
        <app-stat etiqueta="Mensajes pendientes" [valor]="d.stats.mensajesPendientes" icono="mail" color="gray" [nota]="d.stats.usuariosBloqueados + ' usuarios bloqueados'" />
      </section>

      <div class="mt-8 grid gap-6 lg:grid-cols-3">
        <section class="card p-6" aria-labelledby="h1"><h2 id="h1" class="font-semibold text-gray-900">Estado de las soluciones</h2><div class="mt-5"><app-barras [items]="estados(d.stats)" /></div></section>
        <section class="card p-6" aria-labelledby="h2"><h2 id="h2" class="font-semibold text-gray-900">Retos por área</h2><div class="mt-5"><app-barras [items]="d.retosPorCategoria" color="#0369a1" /></div></section>
        <section class="card p-6" aria-labelledby="h3"><h2 id="h3" class="font-semibold text-gray-900">Empresas con más soluciones</h2><div class="mt-5"><app-barras [items]="d.topEmpresas" color="#7c3aed" /></div></section>
      </div>

      <section class="card mt-6" aria-labelledby="h4"><div class="flex items-center justify-between border-b border-gray-100 p-5"><h2 id="h4" class="font-semibold text-gray-900">Últimos registros</h2><a routerLink="/admin/usuarios" class="text-sm font-medium text-emerald-800 hover:underline">Ver usuarios</a></div>
        <ul class="divide-y divide-gray-100">@for (u of d.ultimosUsuarios; track u.id) { <li class="flex flex-wrap items-center justify-between gap-2 px-5 py-3"><div><p class="font-medium text-gray-900">{{ u.nombre }}</p><p class="text-xs text-gray-500">{{ u.email }}</p></div>
          <p class="text-sm text-gray-600">{{ rol(u.rol) }} · {{ u.creadoEn | date: 'd MMM y' }}</p></li> }</ul></section>
    } @else { <p class="mt-10 text-center text-gray-500" role="status">Cargando…</p> }`,
})
export class AdminDashboardComponent implements OnInit {
  private api = inject(ApiService);
  r = signal<AdminResumen | null>(null);
  rol = (r: string) => ({ ROLE_ESTUDIANTE: 'Estudiante', ROLE_EMPRESA: 'Empresa', ROLE_ADMIN: 'Administrador' }[r] ?? r);
  estados = (s: AdminStats) => [{ etiqueta: 'Por evaluar', valor: s.postulacionesEnviadas }, { etiqueta: 'Aprobadas', valor: s.aprobadas }, { etiqueta: 'Rechazadas', valor: s.rechazadas }];
  ngOnInit() { this.api.resumenAdmin().subscribe(x => this.r.set(x)); }
}

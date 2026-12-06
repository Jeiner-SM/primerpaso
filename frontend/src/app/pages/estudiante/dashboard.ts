import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { EstudianteResumen } from '../../core/models';
import { IconComponent, MedallaComponent } from '../../shared/icons';
import { RetoCardComponent } from '../../shared/reto-card';
import { PageHeaderComponent, StatComponent } from '../../shared/widgets';

@Component({
  selector: 'app-estudiante-dashboard',
  imports: [RouterLink, RetoCardComponent, PageHeaderComponent, StatComponent, MedallaComponent, IconComponent],
  template: `
    <app-page-header [titulo]="'Hola, ' + nombre() + ' 👋'" subtitulo="Este es tu progreso en PrimerPaso.">
      <a routerLink="/estudiante/retos" class="btn-primary">Explorar retos</a>
    </app-page-header>

    @if (r(); as s) {
      <section class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Resumen">
        <app-stat etiqueta="Retos disponibles" [valor]="s.retosDisponibles" icono="briefcase" color="sky" />
        <app-stat etiqueta="Soluciones enviadas" [valor]="s.enviadas" icono="send" color="violet" [nota]="s.promedioPuntaje !== null ? 'Promedio ' + s.promedioPuntaje.toFixed(0) + '/100' : ''" />
        <app-stat etiqueta="Retos aprobados" [valor]="s.aprobadas" icono="check" color="emerald" />
        <app-stat etiqueta="Certificados" [valor]="s.certificados" icono="award" color="amber" />
        <app-stat etiqueta="Logros desbloqueados" [valor]="s.logrosObtenidos" icono="medal" color="rose" />
        <app-stat etiqueta="Entrevistas pendientes" [valor]="s.entrevistasPendientes" icono="calendar" color="gray" />
      </section>

      <div class="mt-8 grid gap-6 lg:grid-cols-3">
        @if (s.proximoLogro; as pl) {
          <section class="card p-6 lg:col-span-1" aria-labelledby="h-prox">
            <h2 id="h-prox" class="text-sm font-semibold uppercase tracking-wider text-gray-500">Tu próximo logro</h2>
            <div class="mt-4 flex items-center gap-4">
              <app-medalla [icono]="pl.logro.iconoKey" [color]="pl.logro.color" [imagen]="pl.logro.imagenUrl" [obtenido]="false" [tam]="64" [etiqueta]="'Logro bloqueado: ' + pl.logro.nombre" />
              <div><p class="font-semibold text-gray-900">{{ pl.logro.nombre }}</p><p class="text-sm text-gray-600">{{ pl.logro.descripcion }}</p></div>
            </div>
            <div class="mt-5"><div class="mb-1 flex justify-between text-sm"><span class="text-gray-600">Progreso</span><span class="font-semibold text-gray-900">{{ pl.actual }}/{{ pl.logro.umbral }}</span></div>
              <div class="h-2.5 overflow-hidden rounded-full bg-gray-100" role="progressbar" [attr.aria-valuenow]="pl.actual" aria-valuemin="0" [attr.aria-valuemax]="pl.logro.umbral" aria-label="Progreso hacia el siguiente logro"><div class="h-full rounded-full bg-emerald-600" [style.width.%]="pct(pl.actual, pl.logro.umbral)"></div></div></div>
            <p class="mt-3 text-xs text-gray-500">Aprueba {{ pl.logro.umbral - pl.actual }} {{ pl.logro.umbral - pl.actual === 1 ? 'reto más' : 'retos más' }}{{ pl.logro.categoria ? ' de ' + pl.logro.categoria : '' }} para desbloquearlo.</p>
          </section>
        }
        <section class="card p-6" [class.lg:col-span-2]="s.proximoLogro" [class.lg:col-span-3]="!s.proximoLogro" aria-labelledby="h-acc">
          <h2 id="h-acc" class="text-sm font-semibold uppercase tracking-wider text-gray-500">Accesos rápidos</h2>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            @for (a of accesos; track a.ruta) {
              <a [routerLink]="a.ruta" class="flex items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-emerald-300 hover:bg-emerald-50">
                <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><app-icon [name]="a.icono" [size]="20" /></span>
                <span><span class="block font-semibold text-gray-900">{{ a.titulo }}</span><span class="block text-xs text-gray-600">{{ a.texto }}</span></span>
              </a>
            }
          </div>
        </section>
      </div>

      @if (s.recomendados.length) {
        <section class="mt-10" aria-labelledby="h-rec"><h2 id="h-rec" class="text-xl font-bold text-gray-900">Recomendados para ti</h2><p class="text-sm text-gray-600">Según tus áreas de interés.</p>
          <div class="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">@for (x of s.recomendados; track x.id) { <app-reto-card [reto]="x" [link]="['/estudiante/retos', x.id]" /> }</div></section>
      }
      @if (s.proximosCierres.length) {
        <section class="mt-10" aria-labelledby="h-cie"><h2 id="h-cie" class="text-xl font-bold text-gray-900">Próximos cierres</h2>
          <div class="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">@for (x of s.proximosCierres; track x.id) { <app-reto-card [reto]="x" [link]="['/estudiante/retos', x.id]" /> }</div></section>
      }
    } @else { <p class="mt-10 text-center text-gray-500" role="status">Cargando tu panel…</p> }`,
})
export class EstudianteDashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  r = signal<EstudianteResumen | null>(null);
  nombre = computed(() => (this.auth.user()?.nombre ?? '').split(' ')[0]);
  pct = (a: number, u: number) => Math.min(100, (a / u) * 100);
  accesos = [
    { ruta: '/estudiante/retos', icono: 'search', titulo: 'Explorar retos', texto: 'Encuentra tu próximo desafío' },
    { ruta: '/estudiante/postulaciones', icono: 'send', titulo: 'Mis soluciones', texto: 'Estado y feedback' },
    { ruta: '/estudiante/entrevistas', icono: 'calendar', titulo: 'Entrevistas', texto: 'Invitaciones de empresas' },
    { ruta: '/estudiante/perfil', icono: 'user', titulo: 'Mi Nuevo CV', texto: 'Insignias, logros y perfil público' },
  ];
  ngOnInit() { this.api.resumenEstudiante().subscribe(x => this.r.set(x)); }
}

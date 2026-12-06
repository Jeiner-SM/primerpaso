import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { PerfilPublico } from '../../core/models';
import { LogoComponent } from '../../shared/brand';
import { IconComponent, MedallaComponent } from '../../shared/icons';
import { iniciales } from '../../shared/ui';

/** "Nuevo CV" compartible: solo visible si el estudiante activo su perfil publico. */
@Component({
  selector: 'app-cv-publico',
  imports: [RouterLink, DatePipe, LogoComponent, IconComponent, MedallaComponent],
  template: `
    <header class="border-b border-gray-200 bg-white"><div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-3"><a routerLink="/" aria-label="PrimerPaso, inicio"><app-logo /></a>
      <a routerLink="/registro" class="btn-primary">Crear mi Nuevo CV</a></div></header>
    <main id="contenido" tabindex="-1" class="mx-auto max-w-4xl space-y-6 px-4 py-10 outline-none">
      @if (p(); as c) {
        <section class="card flex flex-wrap items-center gap-6 p-6 sm:p-8">
          <span class="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-700 text-3xl font-bold text-white" aria-hidden="true">{{ ini(c.nombre) }}</span>
          <div class="min-w-0 flex-1">
            <h1 class="text-3xl font-bold text-gray-900">{{ c.nombre }}</h1>
            @if (c.carrera) { <p class="text-lg text-gray-600">{{ c.carrera }}</p> }
            @if (c.ciudad) { <p class="mt-1 flex items-center gap-1 text-sm text-gray-500"><app-icon name="pin" [size]="15" /> {{ c.ciudad }}</p> }
            @if (c.descripcion) { <p class="mt-3 text-gray-700">{{ c.descripcion }}</p> }
            <div class="mt-4 flex flex-wrap gap-2">
              @for (a of c.areasInteres; track a) { <span class="chip">{{ a }}</span> }
              @if (c.linkedin) { <a [href]="c.linkedin" target="_blank" rel="noopener noreferrer" class="chip hover:bg-emerald-50"><app-icon name="link" [size]="13" />&nbsp;LinkedIn</a> }
              @if (c.portafolio) { <a [href]="c.portafolio" target="_blank" rel="noopener noreferrer" class="chip hover:bg-emerald-50"><app-icon name="external" [size]="13" />&nbsp;Portafolio</a> }
            </div>
          </div>
        </section>

        @if (c.logros.length) {
          <section class="card p-6" aria-labelledby="h-logros"><h2 id="h-logros" class="text-lg font-semibold text-gray-900">Logros</h2>
            <ul class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              @for (l of c.logros; track l.id) { <li class="flex items-center gap-3"><app-medalla [icono]="l.iconoKey" [color]="l.color" [imagen]="l.imagenUrl" [tam]="52" [etiqueta]="l.nombre" /><div><p class="font-semibold text-gray-900">{{ l.nombre }}</p><p class="text-xs text-gray-600">{{ l.descripcion }}</p></div></li> }
            </ul></section>
        }

        <section class="card p-6" aria-labelledby="h-hab"><h2 id="h-hab" class="text-lg font-semibold text-gray-900">Habilidades técnicas</h2>
          <div class="mt-4 space-y-4">
            @for (h of c.habilidades; track h.nombre) {
              <div><div class="mb-1 flex justify-between text-sm"><span class="font-medium text-gray-800">{{ h.nombre }}</span><span class="text-gray-600">{{ h.nivel }}%</span></div>
                <div class="h-2.5 overflow-hidden rounded-full bg-gray-100"><div class="h-full rounded-full bg-emerald-600" [style.width.%]="h.nivel"></div></div></div>
            } @empty { <p class="text-sm text-gray-500">Sin habilidades registradas.</p> }
          </div></section>

        <section class="card p-6" aria-labelledby="h-ins"><h2 id="h-ins" class="text-lg font-semibold text-gray-900">Insignias de retos</h2>
          <ul class="mt-4 grid gap-3 sm:grid-cols-2">
            @for (i of c.insignias; track i.id) { <li class="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4"><span class="text-emerald-700"><app-icon name="shieldcheck" [size]="26" /></span>
              <div><p class="font-semibold text-gray-900">{{ i.titulo }}</p><p class="text-xs text-gray-600">Validado por {{ i.empresaNombre }} · {{ i.obtenidaEn | date: 'MMM y' }}</p></div></li>
            } @empty { <li class="text-sm text-gray-500">Aún no tiene insignias.</li> }
          </ul></section>

        @if (c.certificados.length) {
          <section class="card p-6" aria-labelledby="h-cert"><h2 id="h-cert" class="text-lg font-semibold text-gray-900">Certificados verificables</h2>
            <ul class="mt-4 divide-y divide-gray-100">
              @for (k of c.certificados; track k.codigo) { <li class="flex flex-wrap items-center justify-between gap-2 py-3"><div><p class="font-medium text-gray-900">{{ k.retoTitulo }}</p><p class="text-sm text-gray-600">{{ k.empresaNombre }} · {{ k.emitidoEn | date: 'MMM y' }}</p></div>
                <a [routerLink]="['/verificar', k.codigo]" class="btn-outline">Verificar {{ k.codigo }}</a></li> }
            </ul></section>
        }
      } @else if (noEncontrado()) {
        <div class="card p-10 text-center"><h1 class="text-xl font-semibold text-gray-900">Este perfil no existe o no es público</h1><a routerLink="/" class="btn-primary mt-6">Ir al inicio</a></div>
      } @else { <p class="text-center text-gray-500" role="status">Cargando…</p> }
    </main>`,
})
export class CvPublicoComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  p = signal<PerfilPublico | null>(null);
  noEncontrado = signal(false);
  ini = iniciales;
  ngOnInit() {
    this.api.cvPublico(this.route.snapshot.paramMap.get('slug') ?? '').subscribe({ next: x => this.p.set(x), error: () => this.noEncontrado.set(true) });
  }
}

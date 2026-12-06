import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AREAS } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { Habilidad, PerfilEstudiante } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent, MedallaComponent } from '../../shared/icons';
import { iniciales } from '../../shared/ui';
import { PageHeaderComponent, StatComponent } from '../../shared/widgets';

/** "El Nuevo CV": sin linea de tiempo laboral; barra de habilidades, insignias de retos, logros y certificados. */
@Component({
  selector: 'app-nuevo-cv',
  imports: [ReactiveFormsModule, DatePipe, RouterLink, IconComponent, MedallaComponent, PageHeaderComponent, StatComponent],
  template: `
    @if (perfil(); as p) {
      <app-page-header titulo="Mi Nuevo CV" subtitulo="Tu experiencia demostrada: sin línea de tiempo laboral, solo lo que sabes hacer.">
        <button type="button" class="btn-outline" (click)="editando() ? editando.set(false) : iniciarEdicion(p)"><app-icon [name]="editando() ? 'x' : 'edit'" [size]="17" /> {{ editando() ? 'Cancelar' : 'Editar perfil' }}</button>
      </app-page-header>

      @if (!editando()) {
        <section class="card mt-6 flex flex-wrap items-center gap-6 p-6">
          <span class="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-700 text-3xl font-bold text-white" aria-hidden="true">{{ ini(p) }}</span>
          <div class="min-w-0 flex-1">
            <h2 class="text-2xl font-bold text-gray-900">{{ p.nombres }} {{ p.apellidos }}</h2>
            @if (p.carrera) { <p class="text-gray-600">{{ p.carrera }}</p> }
            @if (p.ciudad) { <p class="mt-1 flex items-center gap-1 text-sm text-gray-500"><app-icon name="pin" [size]="15" /> {{ p.ciudad }}</p> }
            @if (p.descripcion) { <p class="mt-2 text-gray-700">{{ p.descripcion }}</p> }
            <div class="mt-3 flex flex-wrap gap-2">@for (a of p.areasInteres; track a) { <span class="chip">{{ a }}</span> }</div>
          </div>
        </section>

        <section class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumen">
          <app-stat etiqueta="Retos aprobados" [valor]="p.retosAprobados" icono="check" color="emerald" />
          <app-stat etiqueta="Soluciones enviadas" [valor]="p.totalPostulaciones" icono="send" color="violet" />
          <app-stat etiqueta="Certificados" [valor]="p.certificados.length" icono="award" color="amber" />
          <app-stat etiqueta="Puntaje promedio" [valor]="p.promedioPuntaje !== null ? p.promedioPuntaje.toFixed(0) + '/100' : '—'" icono="chart" color="sky" />
        </section>

        <section class="card mt-6 p-6" aria-labelledby="h-share">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div><h2 id="h-share" class="text-lg font-semibold text-gray-900">Perfil público</h2>
              <p class="text-sm text-gray-600">{{ p.perfilPublico ? 'Cualquier persona con el enlace puede ver tu Nuevo CV (sin tu correo ni fecha de nacimiento).' : 'Tu perfil es privado. Actívalo en «Editar perfil» para compartirlo.' }}</p></div>
            @if (p.perfilPublico) { <div class="flex gap-2"><a [routerLink]="['/cv', p.slug]" target="_blank" class="btn-outline"><app-icon name="eye" [size]="17" /> Ver</a><button type="button" class="btn-primary" (click)="copiar(p)"><app-icon name="link" [size]="17" /> Copiar enlace</button></div> }
          </div>
        </section>

        <section class="card mt-6 p-6" aria-labelledby="h-hab"><h2 id="h-hab" class="text-lg font-semibold text-gray-900">Habilidades técnicas</h2>
          @if (p.habilidades.length === 0) { <p class="mt-3 text-sm text-gray-600">Aún no agregaste habilidades. Usa «Editar perfil».</p> }
          <div class="mt-4 space-y-4">
            @for (h of p.habilidades; track h.nombre) {
              <div><div class="mb-1 flex justify-between text-sm"><span class="font-medium text-gray-800">{{ h.nombre }}</span><span class="text-gray-600">{{ h.nivel }}%</span></div>
                <div class="h-2.5 overflow-hidden rounded-full bg-gray-100" role="progressbar" [attr.aria-valuenow]="h.nivel" aria-valuemin="0" aria-valuemax="100" [attr.aria-label]="h.nombre"><div class="h-full rounded-full bg-emerald-600" [style.width.%]="h.nivel"></div></div></div>
            }
          </div></section>

        <section class="card mt-6 p-6" aria-labelledby="h-logros"><h2 id="h-logros" class="text-lg font-semibold text-gray-900">Logros</h2>
          <p class="text-sm text-gray-600">Se desbloquean automáticamente al aprobar retos.</p>
          <ul class="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            @for (l of p.logros; track l.logro.id) {
              <li class="flex items-center gap-4 rounded-xl border p-4" [class]="l.obtenido ? 'border-emerald-200 bg-emerald-50' : 'border-gray-200'">
                <app-medalla [icono]="l.logro.iconoKey" [color]="l.logro.color" [imagen]="l.logro.imagenUrl" [obtenido]="l.obtenido" [tam]="56" [etiqueta]="l.logro.nombre + (l.obtenido ? ' (obtenido)' : ' (bloqueado)')" />
                <div class="min-w-0 flex-1"><p class="font-semibold text-gray-900">{{ l.logro.nombre }}</p><p class="text-xs text-gray-600">{{ l.logro.descripcion }}</p>
                  @if (l.obtenido) { <p class="mt-1 text-xs font-medium text-emerald-800">Obtenido el {{ l.obtenidoEn | date: 'd MMM y' }}</p> }
                  @else { <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200"><div class="h-full rounded-full bg-emerald-600" [style.width.%]="pct(l.actual, l.logro.umbral)"></div></div><p class="mt-1 text-xs text-gray-600">{{ l.actual }}/{{ l.logro.umbral }}</p> }</div>
              </li>
            } @empty { <li class="text-sm text-gray-600">Aún no hay logros configurados.</li> }
          </ul></section>

        <section class="card mt-6 p-6" aria-labelledby="h-ins"><h2 id="h-ins" class="text-lg font-semibold text-gray-900">Insignias de retos</h2>
          <p class="text-sm text-gray-600">Cada una certifica un reto aprobado por una empresa real.</p>
          <ul class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            @for (i of p.insignias; track i.id) {
              <li class="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-700 text-white"><app-icon name="shieldcheck" [size]="22" /></span>
                <p class="mt-3 font-semibold text-gray-900">{{ i.titulo }}</p><p class="text-xs text-gray-700">Validado por {{ i.empresaNombre }}</p><p class="mt-1 text-xs text-gray-500">{{ i.categoria }} · {{ i.obtenidaEn | date: 'MMM y' }}</p></li>
            } @empty { <li class="text-sm text-gray-600">Aún no tienes insignias. ¡Resuelve tu primer reto!</li> }
          </ul>
          <a routerLink="/estudiante/retos" class="btn-primary mt-6">Resolver un reto para ganar más</a></section>
      } @else {
        <form class="card mt-6 space-y-5 p-6" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="n">Nombres</label><input id="n" class="input" formControlName="nombres" /></div>
            <div><label class="label" for="a">Apellidos</label><input id="a" class="input" formControlName="apellidos" /></div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="c">Carrera o estudios</label><input id="c" class="input" formControlName="carrera" /></div>
            <div><label class="label" for="ci">Ciudad</label><input id="ci" class="input" formControlName="ciudad" /></div>
          </div>
          <div><label class="label" for="d">Sobre mí</label><textarea id="d" rows="3" class="input" formControlName="descripcion" maxlength="600"></textarea></div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="li">LinkedIn (URL)</label><input id="li" class="input" formControlName="linkedin" placeholder="https://linkedin.com/in/..." /></div>
            <div><label class="label" for="po">Portafolio (URL)</label><input id="po" class="input" formControlName="portafolio" placeholder="https://..." /></div>
          </div>
          <fieldset><legend class="label">Áreas de interés</legend>
            <div class="flex flex-wrap gap-2">@for (a of areas; track a) { <button type="button" class="rounded-full border px-3 py-1.5 text-sm" [attr.aria-pressed]="sel().has(a)" [class]="sel().has(a) ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300 bg-white text-gray-700'" (click)="toggle(a)">{{ a }}</button> }</div></fieldset>
          <fieldset><legend class="label">Habilidades técnicas</legend>
            @for (h of habs(); track $index) {
              <div class="mb-2 flex flex-wrap items-center gap-3">
                <input class="input max-w-xs flex-1" [value]="h.nombre" (input)="setNombre($index, $any($event.target).value)" [attr.aria-label]="'Habilidad ' + ($index + 1)" />
                <input type="range" min="1" max="100" class="w-40 accent-emerald-700" [value]="h.nivel" (input)="setNivel($index, $any($event.target).value)" [attr.aria-label]="'Nivel de la habilidad ' + ($index + 1)" />
                <span class="w-10 text-sm text-gray-600">{{ h.nivel }}%</span>
                <button type="button" class="btn-ghost px-2" (click)="quitar($index)" aria-label="Quitar habilidad"><app-icon name="x" [size]="18" /></button>
              </div>
            }
            <button type="button" class="btn-outline" (click)="agregar()"><app-icon name="plus" [size]="16" /> Agregar habilidad</button></fieldset>
          <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4"><input type="checkbox" class="mt-0.5 h-5 w-5 accent-emerald-700" formControlName="perfilPublico" />
            <span><span class="block font-semibold text-gray-900">Hacer público mi Nuevo CV</span><span class="block text-sm text-gray-600">Podrás compartir un enlace. Nunca se muestran tu correo ni tu fecha de nacimiento.</span></span></label>
          <button class="btn-primary" [disabled]="guardando() || form.invalid || sel().size === 0">{{ guardando() ? 'Guardando…' : 'Guardar cambios' }}</button>
        </form>
      }
    } @else { <p class="text-center text-gray-500" role="status">Cargando…</p> }`,
})
export class NuevoCvComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  areas = AREAS;
  perfil = signal<PerfilEstudiante | null>(null);
  editando = signal(false);
  guardando = signal(false);
  sel = signal<Set<string>>(new Set());
  habs = signal<Habilidad[]>([]);
  form = this.fb.nonNullable.group({ nombres: ['', Validators.required], apellidos: ['', Validators.required], carrera: [''], ciudad: [''], descripcion: [''], linkedin: [''], portafolio: [''], perfilPublico: [false] });

  ngOnInit() { this.api.perfilEstudiante().subscribe(p => this.perfil.set(p)); }
  ini = (p: PerfilEstudiante) => iniciales(p.nombres + ' ' + p.apellidos);
  pct = (a: number, u: number) => Math.min(100, (a / u) * 100);

  iniciarEdicion(p: PerfilEstudiante) {
    this.form.reset({ nombres: p.nombres, apellidos: p.apellidos, carrera: p.carrera ?? '', ciudad: p.ciudad ?? '', descripcion: p.descripcion ?? '', linkedin: p.linkedin ?? '', portafolio: p.portafolio ?? '', perfilPublico: p.perfilPublico });
    this.sel.set(new Set(p.areasInteres));
    this.habs.set(p.habilidades.map(h => ({ ...h })));
    this.editando.set(true);
  }
  toggle(a: string) { this.sel.update(s => { const n = new Set(s); n.has(a) ? n.delete(a) : n.add(a); return n; }); }
  agregar() { this.habs.update(l => [...l, { nombre: '', nivel: 50 }]); }
  quitar(i: number) { this.habs.update(l => l.filter((_, k) => k !== i)); }
  setNombre(i: number, v: string) { this.habs.update(l => l.map((h, k) => (k === i ? { ...h, nombre: v } : h))); }
  setNivel(i: number, v: string) { this.habs.update(l => l.map((h, k) => (k === i ? { ...h, nivel: Number(v) } : h))); }

  guardar() {
    this.guardando.set(true);
    this.api.actualizarPerfilEstudiante({ ...this.form.getRawValue(), areasInteres: [...this.sel()], habilidades: this.habs().filter(h => h.nombre.trim()) }).subscribe({
      next: p => { this.perfil.set(p); this.editando.set(false); this.guardando.set(false); this.toast.ok('Perfil actualizado'); },
      error: e => { this.guardando.set(false); this.toast.error(mensajeError(e)); },
    });
  }
  copiar(p: PerfilEstudiante) {
    const url = `${location.origin}/cv/${p.slug}`;
    navigator.clipboard?.writeText(url).then(() => this.toast.ok('Enlace copiado'), () => this.toast.info(url));
  }
}

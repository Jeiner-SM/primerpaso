import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AREAS } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { Logro } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent, LOGRO_ICONOS, MedallaComponent } from '../../shared/icons';
import { PageHeaderComponent } from '../../shared/widgets';

interface Form { nombre: string; descripcion: string; iconoKey: string; color: string; categoria: string; umbral: number; activo: boolean; }
const NUEVO: Form = { nombre: '', descripcion: '', iconoKey: 'star', color: '#047857', categoria: '', umbral: 1, activo: true };

/** El admin define cada logro: nombre, icono o imagen, color y cuantos retos aprobados lo desbloquean. */
@Component({
  selector: 'app-admin-logros',
  imports: [FormsModule, IconComponent, MedallaComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Logros y umbrales" subtitulo="Configura qué logros existen, cómo se ven y cuántos retos aprobados se necesitan para desbloquearlos.">
      <button type="button" class="btn-primary" (click)="nuevo()">+ Nuevo logro</button>
    </app-page-header>

    <div class="mt-6 grid gap-6 xl:grid-cols-5">
      <section class="xl:col-span-3" aria-label="Logros existentes">
        <ul class="grid gap-4 sm:grid-cols-2">
          @for (l of lista(); track l.id) {
            <li class="card flex flex-col p-5" [class.ring-2]="editId() === l.id" [class.ring-emerald-600]="editId() === l.id">
              <div class="flex items-center gap-4"><app-medalla [icono]="l.iconoKey" [color]="l.color" [imagen]="l.imagenUrl" [tam]="60" [etiqueta]="l.nombre" />
                <div class="min-w-0"><p class="font-semibold text-gray-900">{{ l.nombre }}</p><p class="text-xs text-gray-600">{{ l.descripcion }}</p></div></div>
              <dl class="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div class="rounded-lg bg-gray-50 p-2"><dt class="text-gray-500">Umbral</dt><dd class="text-base font-bold text-gray-900">{{ l.umbral }}</dd></div>
                <div class="rounded-lg bg-gray-50 p-2"><dt class="text-gray-500">Otorgado</dt><dd class="text-base font-bold text-gray-900">{{ l.totalOtorgados }}</dd></div>
                <div class="rounded-lg p-2" [class]="l.activo ? 'bg-emerald-50' : 'bg-gray-100'"><dt class="text-gray-500">Estado</dt><dd class="text-sm font-bold" [class]="l.activo ? 'text-emerald-800' : 'text-gray-600'">{{ l.activo ? 'Activo' : 'Inactivo' }}</dd></div>
              </dl>
              <p class="mt-3 text-xs text-gray-600">{{ l.umbral }} {{ l.umbral === 1 ? 'reto aprobado' : 'retos aprobados' }}{{ l.categoria ? ' de ' + l.categoria : ' (de cualquier área)' }}</p>
              <button type="button" class="btn-outline mt-4" (click)="editar(l)"><app-icon name="edit" [size]="16" /> Editar</button>
            </li>
          } @empty { <li class="card p-8 text-center text-sm text-gray-600 sm:col-span-2">No hay logros configurados.</li> }
        </ul>
      </section>

      <section class="xl:col-span-2" aria-labelledby="h-form">
        <form class="card sticky top-20 space-y-5 p-6" (submit)="$event.preventDefault(); guardar()">
          <h2 id="h-form" class="text-lg font-semibold text-gray-900">{{ editId() ? 'Editar logro' : 'Nuevo logro' }}</h2>
          <div class="flex items-center gap-4 rounded-xl bg-gray-50 p-4"><app-medalla [icono]="f.iconoKey" [color]="f.color" [imagen]="imagenActual()" [tam]="64" etiqueta="Vista previa" /><p class="text-sm text-gray-600">Vista previa de cómo se verá la medalla.</p></div>
          <div><label class="label" for="n">Nombre</label><input id="n" class="input" name="nombre" [(ngModel)]="f.nombre" maxlength="80" required /></div>
          <div><label class="label" for="d">Descripción</label><input id="d" class="input" name="descripcion" [(ngModel)]="f.descripcion" maxlength="300" /></div>
          <fieldset><legend class="label">Icono</legend>
            <div class="grid grid-cols-8 gap-1.5" role="radiogroup" aria-label="Icono del logro">
              @for (i of iconos; track i) {
                <button type="button" role="radio" [attr.aria-checked]="f.iconoKey === i" [attr.aria-label]="i" class="flex h-10 items-center justify-center rounded-lg border"
                        [class]="f.iconoKey === i ? 'border-emerald-700 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-600 hover:bg-gray-50'" (click)="f.iconoKey = i"><app-icon [name]="i" [size]="19" /></button>
              }
            </div></fieldset>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="c">Color</label><div class="flex items-center gap-2"><input id="c" type="color" class="h-11 w-14 cursor-pointer rounded-lg border border-gray-300 bg-white p-1" name="color" [(ngModel)]="f.color" /><span class="font-mono text-sm text-gray-700">{{ f.color }}</span></div></div>
            <div><label class="label" for="u">Retos aprobados para desbloquear</label><input id="u" type="number" min="1" max="100" class="input" name="umbral" [(ngModel)]="f.umbral" required /></div>
          </div>
          <div><label class="label" for="a">Área que cuenta</label>
            <select id="a" class="input" name="categoria" [(ngModel)]="f.categoria"><option value="">Cualquier área</option>@for (a of areas; track a) { <option [value]="a">{{ a }}</option> }</select></div>
          <label class="flex items-center gap-3 text-sm text-gray-800"><input type="checkbox" class="h-5 w-5 accent-emerald-700" name="activo" [(ngModel)]="f.activo" /> Logro activo (se puede desbloquear)</label>

          @if (editId()) {
            <div class="rounded-xl border border-gray-200 p-4"><p class="label">Imagen personalizada (opcional)</p>
              <p class="mb-2 text-xs text-gray-600">PNG, JPG o WEBP de hasta 2 MB. Reemplaza al icono.</p>
              <input type="file" class="input" accept=".png,.jpg,.jpeg,.webp" (change)="subirImagen($event)" aria-label="Subir imagen del logro" />
              @if (imagenActual()) { <button type="button" class="btn-danger mt-3" (click)="quitarImagen()">Quitar imagen</button> }</div>
          } @else { <p class="text-xs text-gray-500">Podrás subir una imagen personalizada después de crear el logro.</p> }

          <div class="flex gap-3"><button class="btn-primary" [disabled]="!f.nombre.trim() || guardando()">{{ guardando() ? 'Guardando…' : (editId() ? 'Guardar cambios' : 'Crear logro') }}</button>
            @if (editId()) { <button type="button" class="btn-ghost" (click)="nuevo()">Cancelar</button> }</div>
        </form>
      </section>
    </div>`,
})
export class AdminLogrosComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  areas = AREAS;
  iconos = LOGRO_ICONOS;
  lista = signal<Logro[]>([]);
  editId = signal<number | null>(null);
  guardando = signal(false);
  imagenActual = signal<string | null>(null);
  f: Form = { ...NUEVO };

  ngOnInit() { this.cargar(); }
  cargar() { this.api.logrosAdmin().subscribe(l => this.lista.set(l)); }
  nuevo() { this.editId.set(null); this.imagenActual.set(null); this.f = { ...NUEVO }; }
  editar(l: Logro) {
    this.editId.set(l.id); this.imagenActual.set(l.imagenUrl);
    this.f = { nombre: l.nombre, descripcion: l.descripcion ?? '', iconoKey: l.iconoKey, color: l.color, categoria: l.categoria ?? '', umbral: l.umbral, activo: l.activo };
  }

  guardar() {
    this.guardando.set(true);
    const body = { ...this.f, umbral: Number(this.f.umbral) };
    const id = this.editId();
    (id ? this.api.actualizarLogro(id, body) : this.api.crearLogro(body)).subscribe({
      next: l => { this.guardando.set(false); this.toast.ok(id ? 'Logro actualizado' : 'Logro creado'); this.cargar(); this.editar(l); },
      error: e => { this.guardando.set(false); this.toast.error(mensajeError(e)); },
    });
  }

  subirImagen(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0]; const id = this.editId();
    if (!f || !id) return;
    if (f.size > 2 * 1024 * 1024) { this.toast.error('La imagen no puede superar los 2 MB.'); return; }
    this.api.subirImagenLogro(id, f).subscribe({ next: l => { this.imagenActual.set(l.imagenUrl); this.cargar(); this.toast.ok('Imagen actualizada'); }, error: e => this.toast.error(mensajeError(e)) });
  }
  quitarImagen() { const id = this.editId(); if (id) this.api.quitarImagenLogro(id).subscribe({ next: () => { this.imagenActual.set(null); this.cargar(); this.toast.ok('Imagen quitada'); }, error: e => this.toast.error(mensajeError(e)) }); }
}

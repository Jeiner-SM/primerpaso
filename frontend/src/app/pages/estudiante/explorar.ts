import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AREAS } from '../../core/config';
import { Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { RetoCardComponent } from '../../shared/reto-card';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-explorar',
  imports: [FormsModule, RetoCardComponent, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Explorar retos" subtitulo="Elige un reto real, resuélvelo y demuestra lo que sabes hacer." />

    <form class="card mt-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5" (submit)="$event.preventDefault(); cargar()" role="search" aria-label="Filtros de retos">
      <div class="lg:col-span-2"><label class="label" for="q">Buscar</label><input id="q" class="input" type="search" name="q" [(ngModel)]="q" placeholder="Título, empresa o palabra clave" /></div>
      <div><label class="label" for="cat">Área</label><select id="cat" class="input" name="categoria" [(ngModel)]="categoria" (change)="cargar()"><option value="">Todas</option>@for (a of areas; track a) { <option [value]="a">{{ a }}</option> }</select></div>
      <div><label class="label" for="dif">Dificultad</label><select id="dif" class="input" name="dificultad" [(ngModel)]="dificultad" (change)="cargar()"><option value="">Todas</option><option value="BASICA">Básica</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select></div>
      <div><label class="label" for="ord">Ordenar por</label><select id="ord" class="input" name="orden" [(ngModel)]="orden"><option value="cierre">Cierre más cercano</option><option value="reciente">Destacados primero</option><option value="duracion">Menor duración</option></select></div>
      <fieldset class="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-2 lg:col-span-5"><legend class="sr-only">Recompensas</legend>
        <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" class="h-5 w-5 accent-emerald-700" name="cert" [(ngModel)]="soloCert" /> Con certificado</label>
        <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" class="h-5 w-5 accent-emerald-700" name="ent" [(ngModel)]="soloEntrevista" /> Con entrevista</label>
        <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" class="h-5 w-5 accent-emerald-700" name="nuevos" [(ngModel)]="ocultarEnviados" /> Ocultar los que ya resolví</label>
        <button class="btn-outline ml-auto">Buscar</button>
      </fieldset>
    </form>

    <p class="mt-6 text-sm text-gray-600" aria-live="polite">{{ cargando() ? 'Buscando…' : visibles().length + (visibles().length === 1 ? ' reto encontrado' : ' retos encontrados') }}</p>
    @if (!cargando() && visibles().length === 0) { <div class="mt-4"><app-vacio titulo="No hay retos que coincidan" texto="Prueba con otros filtros o vuelve pronto: las empresas publican retos nuevos cada semana." icono="search" /></div> }
    <div class="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      @for (r of visibles(); track r.id) { <app-reto-card [reto]="r" [link]="['/estudiante/retos', r.id]" [accion]="r.yaPostulado ? 'Ver mi envío' : 'Ver reto'" [guardable]="true" (alGuardar)="guardar($event)" /> }
    </div>`,
})
export class ExplorarComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  areas = AREAS;
  q = ''; categoria = ''; dificultad = ''; orden = 'cierre';
  soloCert = false; soloEntrevista = false; ocultarEnviados = false;
  retos = signal<Reto[]>([]);
  cargando = signal(true);
  private filtros = signal(0);

  visibles = computed(() => {
    this.filtros();
    let l = this.retos().filter(r => (!this.soloCert || r.ofreceCertificado) && (!this.soloEntrevista || r.ofreceEntrevista) && (!this.ocultarEnviados || !r.yaPostulado));
    if (this.orden === 'duracion') l = [...l].sort((a, b) => (a.duracionHoras ?? 99) - (b.duracionHoras ?? 99));
    if (this.orden === 'reciente') l = [...l].sort((a, b) => Number(b.destacado) - Number(a.destacado));
    return l;
  });

  ngOnInit() { this.cargar(); }
  cargar() {
    this.cargando.set(true);
    this.api.retos({ q: this.q.trim(), categoria: this.categoria, dificultad: this.dificultad }).subscribe({ next: r => { this.retos.set(r); this.cargando.set(false); }, error: () => this.cargando.set(false) });
  }
  guardar(r: Reto) {
    this.api.alternarGuardado(r.id).subscribe({
      next: x => { this.retos.update(l => l.map(y => (y.id === r.id ? { ...y, guardado: x.guardado } : y))); this.toast.ok(x.guardado ? 'Reto guardado' : 'Reto quitado de guardados'); },
      error: () => this.toast.error('No se pudo actualizar'),
    });
  }
}

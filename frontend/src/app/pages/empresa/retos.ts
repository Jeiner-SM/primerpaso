import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-empresa-retos',
  imports: [RouterLink, DatePipe, FormsModule, EstadoBadgeComponent, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Mis retos" subtitulo="Crea, edita, publica y evalúa tus micro-retos.">
      <a routerLink="/empresa/retos/nuevo" class="btn-primary">+ Crear reto</a>
    </app-page-header>
    <div class="mt-6 flex flex-wrap gap-3">
      <div class="min-w-56 flex-1"><label class="sr-only" for="b">Buscar</label><input id="b" class="input" type="search" placeholder="Buscar por título…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>
      <div><label class="sr-only" for="e">Estado</label><select id="e" class="input" [ngModel]="estado()" (ngModelChange)="estado.set($event)"><option value="">Todos los estados</option><option value="BORRADOR">Borradores</option><option value="PUBLICADO">Publicados</option><option value="CERRADO">Cerrados</option></select></div>
    </div>

    @if (!cargando() && retos().length === 0) { <div class="mt-6"><app-vacio titulo="Todavía no tienes retos" texto="Publica tu primer micro-reto para empezar." icono="briefcase"><a routerLink="/empresa/retos/nuevo" class="btn-primary">Crear reto</a></app-vacio></div> }
    @else {
      <div class="card mt-6 overflow-x-auto">
        <table class="w-full min-w-[760px] text-left text-sm">
          <caption class="sr-only">Lista de retos de la empresa</caption>
          <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Reto</th><th scope="col" class="p-4">Estado</th><th scope="col" class="p-4">Cierre</th><th scope="col" class="p-4">Soluciones</th><th scope="col" class="p-4 text-right">Acciones</th></tr></thead>
          <tbody class="divide-y divide-gray-100">
            @for (r of visibles(); track r.id) {
              <tr>
                <td class="p-4"><p class="font-medium text-gray-900">{{ r.titulo }}</p><p class="text-xs text-gray-500">{{ r.categoria }}</p></td>
                <td class="p-4"><app-estado-badge [estado]="r.estado" />@if (r.vencido && r.estado === 'PUBLICADO') { <span class="chip ml-2">Vencido</span> }</td>
                <td class="p-4 text-gray-700">{{ r.fechaLimite | date: 'd MMM y' }}</td>
                <td class="p-4 text-gray-700">{{ r.numPostulaciones }}</td>
                <td class="p-4"><div class="flex flex-wrap justify-end gap-2">
                  <a [routerLink]="['/empresa/retos', r.id, 'soluciones']" class="btn-outline">Soluciones</a>
                  @if (r.estado !== 'CERRADO') { <a [routerLink]="['/empresa/retos', r.id, 'editar']" class="btn-outline">Editar</a> }
                  @if (r.estado === 'BORRADOR') { <button type="button" class="btn-primary" (click)="publicar(r)">Publicar</button> }
                  @if (r.estado === 'PUBLICADO') { <button type="button" class="btn-outline" (click)="cerrar(r)">Cerrar</button> }
                  <button type="button" class="btn-danger" (click)="eliminar(r)">Eliminar</button>
                </div></td>
              </tr>
            } @empty { <tr><td colspan="5" class="p-8 text-center text-gray-600">Ningún reto coincide con el filtro.</td></tr> }
          </tbody>
        </table>
      </div>
    }`,
})
export class EmpresaRetosComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  retos = signal<Reto[]>([]);
  cargando = signal(true);
  q = signal(''); estado = signal('');
  visibles = computed(() => this.retos().filter(r => (!this.estado() || r.estado === this.estado()) && (!this.q().trim() || r.titulo.toLowerCase().includes(this.q().trim().toLowerCase()))));

  ngOnInit() { this.cargar(); }
  cargar() { this.api.retosEmpresa().subscribe({ next: r => { this.retos.set(r); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  publicar(r: Reto) { this.api.publicarReto(r.id).subscribe({ next: () => { this.toast.ok('Reto publicado'); this.cargar(); }, error: e => this.toast.error(mensajeError(e)) }); }
  cerrar(r: Reto) {
    if (!confirm('¿Cerrar este reto? Los estudiantes ya no podrán enviar soluciones.')) return;
    this.api.cerrarReto(r.id).subscribe({ next: () => { this.toast.ok('Reto cerrado'); this.cargar(); }, error: e => this.toast.error(mensajeError(e)) });
  }
  eliminar(r: Reto) {
    if (!confirm(`¿Eliminar «${r.titulo}»? Esta acción no se puede deshacer.`)) return;
    this.api.eliminarReto(r.id).subscribe({ next: () => { this.toast.ok('Reto eliminado'); this.cargar(); }, error: e => this.toast.error(mensajeError(e)) });
  }
}

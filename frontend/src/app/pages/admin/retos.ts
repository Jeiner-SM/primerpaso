import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-retos',
  imports: [DatePipe, FormsModule, EstadoBadgeComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Retos de la plataforma" subtitulo="Modera los retos y destaca los mejores en la portada." />
    <div class="mt-5 flex flex-wrap gap-3"><div class="min-w-64 flex-1"><label class="sr-only" for="b">Buscar</label><input id="b" class="input" type="search" placeholder="Buscar por título o empresa…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div></div>
    <div class="card mt-5 overflow-x-auto">
      <table class="w-full min-w-[820px] text-left text-sm"><caption class="sr-only">Retos de la plataforma</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Reto</th><th scope="col" class="p-4">Empresa</th><th scope="col" class="p-4">Estado</th><th scope="col" class="p-4">Cierre</th><th scope="col" class="p-4">Soluciones</th><th scope="col" class="p-4 text-right">Acciones</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (r of visibles(); track r.id) {
            <tr><td class="p-4 font-medium text-gray-900">{{ r.titulo }} @if (r.destacado) { <span class="chip ml-1 border-amber-200 bg-amber-50 text-amber-800">Destacado</span> }</td>
              <td class="p-4 text-gray-700">{{ r.empresaNombre }}</td><td class="p-4"><app-estado-badge [estado]="r.estado" /></td><td class="p-4 text-gray-700">{{ r.fechaLimite | date: 'd MMM y' }}</td><td class="p-4 text-gray-700">{{ r.numPostulaciones }}</td>
              <td class="p-4"><div class="flex flex-wrap justify-end gap-2">
                @if (r.estado === 'PUBLICADO') { <button type="button" class="btn-outline" (click)="destacar(r)">{{ r.destacado ? 'Quitar destacado' : 'Destacar' }}</button><button type="button" class="btn-danger" (click)="cerrar(r)">Cerrar</button> }
              </div></td></tr>
          }
        </tbody></table></div>`,
})
export class AdminRetosComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Reto[]>([]);
  q = signal('');
  visibles = computed(() => { const t = this.q().trim().toLowerCase(); return this.lista().filter(r => !t || (r.titulo + ' ' + r.empresaNombre).toLowerCase().includes(t)); });
  ngOnInit() { this.api.retosAdmin().subscribe(l => this.lista.set(l)); }
  private act(n: Reto) { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); }
  cerrar(r: Reto) { if (confirm(`¿Cerrar «${r.titulo}»?`)) this.api.cerrarRetoAdmin(r.id).subscribe({ next: n => { this.act(n); this.toast.ok('Reto cerrado'); }, error: e => this.toast.error(mensajeError(e)) }); }
  destacar(r: Reto) { this.api.destacarReto(r.id, !r.destacado).subscribe({ next: n => { this.act(n); this.toast.ok(n.destacado ? 'Reto destacado' : 'Reto sin destacar'); }, error: e => this.toast.error(mensajeError(e)) }); }
}

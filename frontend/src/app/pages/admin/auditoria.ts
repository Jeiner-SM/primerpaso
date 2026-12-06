import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Auditoria } from '../../core/models';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-auditoria',
  imports: [DatePipe, PageHeaderComponent],
  template: `
    <app-page-header titulo="Auditoría" subtitulo="Últimas 200 acciones sensibles realizadas por administradores." />
    <div class="card mt-6 overflow-x-auto">
      <table class="w-full min-w-[640px] text-left text-sm"><caption class="sr-only">Registro de auditoría</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Fecha</th><th scope="col" class="p-4">Actor</th><th scope="col" class="p-4">Acción</th><th scope="col" class="p-4">Detalle</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (a of lista(); track a.id) { <tr><td class="p-4 text-gray-700">{{ a.creadaEn | date: 'd MMM y, HH:mm' }}</td><td class="p-4 text-gray-700">{{ a.actor }}</td><td class="p-4"><span class="chip">{{ a.accion }}</span></td><td class="p-4 text-gray-700">{{ a.detalle }}</td></tr> }
          @empty { <tr><td colspan="4" class="p-8 text-center text-gray-600">Aún no hay registros.</td></tr> }
        </tbody></table></div>`,
})
export class AdminAuditoriaComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<Auditoria[]>([]);
  ngOnInit() { this.api.auditoria().subscribe(l => this.lista.set(l)); }
}

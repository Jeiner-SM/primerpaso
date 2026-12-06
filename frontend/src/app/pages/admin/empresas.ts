import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { EmpresaAdmin } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-empresas',
  imports: [DatePipe, IconComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Empresas" subtitulo="Verifica a las empresas para mostrar la insignia de confianza en sus retos." />
    <div class="card mt-6 overflow-x-auto">
      <table class="w-full min-w-[820px] text-left text-sm"><caption class="sr-only">Empresas registradas</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Empresa</th><th scope="col" class="p-4">RUC</th><th scope="col" class="p-4">Sector</th><th scope="col" class="p-4">Retos</th><th scope="col" class="p-4">Registro</th><th scope="col" class="p-4">Verificación</th><th scope="col" class="p-4 text-right">Acción</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (e of lista(); track e.id) {
            <tr><td class="p-4"><p class="font-medium text-gray-900">{{ e.razonSocial }}</p><p class="text-xs text-gray-500">{{ e.email }}</p></td>
              <td class="p-4 font-mono text-xs text-gray-700">{{ e.ruc }}</td><td class="p-4 text-gray-700">{{ e.sector }}</td><td class="p-4 text-gray-700">{{ e.retos }}</td><td class="p-4 text-gray-700">{{ e.creadoEn | date: 'd MMM y' }}</td>
              <td class="p-4">@if (e.verificada) { <span class="chip border-emerald-200 bg-emerald-50 text-emerald-800"><app-icon name="verified" [size]="13" />&nbsp;Verificada</span> } @else { <span class="chip border-amber-200 bg-amber-50 text-amber-800">Pendiente</span> }</td>
              <td class="p-4 text-right"><button type="button" [class]="e.verificada ? 'btn-outline' : 'btn-primary'" (click)="alternar(e)">{{ e.verificada ? 'Quitar verificación' : 'Verificar' }}</button></td></tr>
          }
        </tbody></table></div>`,
})
export class AdminEmpresasComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<EmpresaAdmin[]>([]);
  ngOnInit() { this.api.empresasAdmin().subscribe(l => this.lista.set(l)); }
  alternar(e: EmpresaAdmin) {
    this.api.verificarEmpresa(e.id, !e.verificada).subscribe({ next: n => { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); this.toast.ok(n.verificada ? 'Empresa verificada' : 'Verificación retirada'); }, error: x => this.toast.error(mensajeError(x)) });
  }
}

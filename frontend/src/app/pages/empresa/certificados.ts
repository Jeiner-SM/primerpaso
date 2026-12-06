import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Certificado } from '../../core/models';
import { CertificadoVistaComponent } from '../../shared/certificado';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-certificados-empresa',
  imports: [DatePipe, CertificadoVistaComponent, IconComponent, PageHeaderComponent, VacioComponent],
  template: `
    <div class="no-print"><app-page-header titulo="Certificados emitidos" subtitulo="Certificados que tu empresa entregó a estudiantes. Todos son verificables públicamente." /></div>
    @if (!cargando() && lista().length === 0) { <div class="no-print mt-6"><app-vacio titulo="Aún no emitiste certificados" texto="Puedes emitirlos desde la pantalla de soluciones, al aprobar una solución." icono="award" /></div> }
    <div class="no-print mt-6 overflow-x-auto card" [class.hidden]="lista().length === 0">
      <table class="w-full min-w-[640px] text-left text-sm"><caption class="sr-only">Certificados emitidos</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Código</th><th scope="col" class="p-4">Estudiante</th><th scope="col" class="p-4">Reto</th><th scope="col" class="p-4">Fecha</th><th scope="col" class="p-4 text-right">Acción</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (c of lista(); track c.codigo) { <tr><td class="p-4 font-mono text-xs">{{ c.codigo }}</td><td class="p-4 font-medium text-gray-900">{{ c.estudiante }}</td><td class="p-4 text-gray-700">{{ c.retoTitulo }}</td><td class="p-4 text-gray-700">{{ c.emitidoEn | date: 'd MMM y' }}</td>
            <td class="p-4 text-right"><button type="button" class="btn-outline" (click)="sel.set(c)">Ver</button></td></tr> }
        </tbody></table>
    </div>
    @if (sel(); as c) {
      <section class="mt-8" aria-label="Vista del certificado"><div class="no-print mb-4 flex justify-end gap-2"><button type="button" class="btn-primary" (click)="imprimir()"><app-icon name="print" [size]="17" /> Imprimir / guardar PDF</button><button type="button" class="btn-ghost" (click)="sel.set(null)">Cerrar</button></div>
        <app-certificado [c]="c" /></section>
    }`,
})
export class CertificadosEmpresaComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<Certificado[]>([]);
  cargando = signal(true);
  sel = signal<Certificado | null>(null);
  ngOnInit() { this.api.certificadosEmpresa().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  imprimir() { window.print(); }
}

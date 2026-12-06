import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Certificado } from '../../core/models';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-certificados',
  imports: [DatePipe, FormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header titulo="Certificados emitidos" [subtitulo]="lista().length + ' certificados en la plataforma'" />
    <div class="mt-5 max-w-md"><label class="sr-only" for="b">Buscar</label><input id="b" class="input" type="search" placeholder="Buscar por código, estudiante o empresa…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>
    <div class="card mt-5 overflow-x-auto">
      <table class="w-full min-w-[780px] text-left text-sm"><caption class="sr-only">Certificados emitidos</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Código</th><th scope="col" class="p-4">Estudiante</th><th scope="col" class="p-4">Reto</th><th scope="col" class="p-4">Empresa</th><th scope="col" class="p-4">Puntaje</th><th scope="col" class="p-4">Fecha</th><th scope="col" class="p-4 text-right">Verificar</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (c of visibles(); track c.codigo) {
            <tr><td class="p-4 font-mono text-xs">{{ c.codigo }}</td><td class="p-4 font-medium text-gray-900">{{ c.estudiante }}</td><td class="p-4 text-gray-700">{{ c.retoTitulo }}</td><td class="p-4 text-gray-700">{{ c.empresaNombre }}</td>
              <td class="p-4 text-gray-700">{{ c.puntaje ?? '—' }}</td><td class="p-4 text-gray-700">{{ c.emitidoEn | date: 'd MMM y' }}</td><td class="p-4 text-right"><a [routerLink]="['/verificar', c.codigo]" class="btn-outline px-3 py-1.5">Abrir</a></td></tr>
          } @empty { <tr><td colspan="7" class="p-8 text-center text-gray-600">No hay certificados.</td></tr> }
        </tbody></table></div>`,
})
export class AdminCertificadosComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<Certificado[]>([]);
  q = signal('');
  visibles = computed(() => { const t = this.q().trim().toLowerCase(); return this.lista().filter(c => !t || (c.codigo + ' ' + c.estudiante + ' ' + c.empresaNombre).toLowerCase().includes(t)); });
  ngOnInit() { this.api.certificadosAdmin().subscribe(l => this.lista.set(l)); }
}

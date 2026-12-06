import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { InsigniaOtorgada } from '../../core/models';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent, StatComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-insignias',
  imports: [DatePipe, FormsModule, IconComponent, PageHeaderComponent, StatComponent],
  template: `
    <app-page-header titulo="Insignias otorgadas" subtitulo="Seguimiento de las insignias de reto (validadas por empresas) y los logros de plataforma desbloqueados." />
    <section class="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Totales">
      <app-stat etiqueta="Total otorgado" [valor]="lista().length" icono="medal" color="emerald" />
      <app-stat etiqueta="Insignias de reto" [valor]="cuenta('RETO')" icono="shieldcheck" color="sky" />
      <app-stat etiqueta="Logros de plataforma" [valor]="cuenta('LOGRO')" icono="trophy" color="amber" />
    </section>
    <div class="mt-6 flex flex-wrap gap-3">
      <div class="min-w-64 flex-1"><label class="sr-only" for="b">Buscar</label><input id="b" class="input" type="search" placeholder="Buscar por estudiante o insignia…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>
      <div><label class="sr-only" for="o">Tipo</label><select id="o" class="input" [ngModel]="origen()" (ngModelChange)="origen.set($event)"><option value="">Todas</option><option value="RETO">Insignias de reto</option><option value="LOGRO">Logros de plataforma</option></select></div>
    </div>
    <div class="card mt-5 overflow-x-auto">
      <table class="w-full min-w-[720px] text-left text-sm"><caption class="sr-only">Insignias otorgadas</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Tipo</th><th scope="col" class="p-4">Insignia</th><th scope="col" class="p-4">Detalle</th><th scope="col" class="p-4">Estudiante</th><th scope="col" class="p-4">Fecha</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (i of visibles(); track $index) {
            <tr><td class="p-4"><span class="chip" [class]="i.origen === 'RETO' ? 'border-sky-200 bg-sky-50 text-sky-800' : 'border-amber-200 bg-amber-50 text-amber-800'"><app-icon [name]="i.origen === 'RETO' ? 'shieldcheck' : 'trophy'" [size]="13" />&nbsp;{{ i.origen === 'RETO' ? 'Reto' : 'Logro' }}</span></td>
              <td class="p-4 font-medium text-gray-900">{{ i.titulo }}</td><td class="p-4 text-gray-700">{{ i.detalle }}</td><td class="p-4 text-gray-700">{{ i.estudiante }}</td><td class="p-4 text-gray-700">{{ i.fecha | date: 'd MMM y, HH:mm' }}</td></tr>
          } @empty { <tr><td colspan="5" class="p-8 text-center text-gray-600">No hay registros.</td></tr> }
        </tbody></table></div>`,
})
export class AdminInsigniasComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<InsigniaOtorgada[]>([]);
  q = signal(''); origen = signal('');
  cuenta = (o: string) => this.lista().filter(i => i.origen === o).length;
  visibles = computed(() => { const t = this.q().trim().toLowerCase(); return this.lista().filter(i => (!this.origen() || i.origen === this.origen()) && (!t || (i.titulo + ' ' + i.estudiante).toLowerCase().includes(t))); });
  ngOnInit() { this.api.insigniasAdmin().subscribe(l => this.lista.set(l)); }
}

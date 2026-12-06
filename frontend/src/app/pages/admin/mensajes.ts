import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Mensaje } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-admin-mensajes',
  imports: [DatePipe, PageHeaderComponent, VacioComponent],
  template: `
    <app-page-header titulo="Mensajes de contacto" [subtitulo]="pendientes() + ' pendientes de atender'" />
    @if (lista().length === 0) { <div class="mt-6"><app-vacio titulo="Sin mensajes" texto="Los mensajes del formulario de contacto aparecerán aquí." icono="mail" /></div> }
    <ul class="mt-6 space-y-4">
      @for (m of lista(); track m.id) {
        <li class="card p-5" [class.border-amber-300]="!m.atendido">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div><p class="font-semibold text-gray-900">{{ m.asunto }}</p><p class="text-sm text-gray-600">{{ m.nombre }} · <a [href]="'mailto:' + m.email + '?subject=Re: ' + m.asunto" class="underline">{{ m.email }}</a> · {{ m.creadaEn | date: "d 'de' MMM, HH:mm" }}</p></div>
            <span class="chip" [class]="m.atendido ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'">{{ m.atendido ? 'Atendido' : 'Pendiente' }}</span>
          </div>
          <p class="mt-3 whitespace-pre-line text-gray-800">{{ m.mensaje }}</p>
          <button type="button" class="btn-outline mt-4" (click)="alternar(m)">{{ m.atendido ? 'Reabrir' : 'Marcar como atendido' }}</button>
        </li>
      }
    </ul>`,
})
export class AdminMensajesComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Mensaje[]>([]);
  pendientes = computed(() => this.lista().filter(m => !m.atendido).length);
  ngOnInit() { this.api.mensajes().subscribe(l => this.lista.set(l)); }
  alternar(m: Mensaje) { this.api.atenderMensaje(m.id, !m.atendido).subscribe({ next: n => this.lista.update(l => l.map(x => (x.id === n.id ? n : x))), error: e => this.toast.error(mensajeError(e)) }); }
}

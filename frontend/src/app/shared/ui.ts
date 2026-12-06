import { Component, input } from '@angular/core';
import { mediaUrl } from '../core/config';
import { ToastService } from '../core/toast.service';
import { inject } from '@angular/core';

export const DIFICULTAD_LABEL: Record<string, string> = { BASICA: 'Básica', MEDIA: 'Media', ALTA: 'Alta' };
export const ESTADO_LABEL: Record<string, string> = {
  BORRADOR: 'Borrador', PUBLICADO: 'Publicado', CERRADO: 'Cerrado',
  ENVIADA: 'En revisión', PRESELECCIONADA: 'Preseleccionada', APROBADA: 'Aprobada', RECHAZADA: 'No aprobada',
  PROPUESTA: 'Propuesta', CONFIRMADA: 'Confirmada', DECLINADA: 'Declinada', CANCELADA: 'Cancelada', REALIZADA: 'Realizada',
};
const ESTADO_CLASE: Record<string, string> = {
  BORRADOR: 'bg-gray-100 text-gray-600 border-gray-200',
  PUBLICADO: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CERRADO: 'bg-gray-100 text-gray-500 border-gray-200',
  ENVIADA: 'bg-amber-50 text-amber-700 border-amber-200',
  APROBADA: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RECHAZADA: 'bg-red-50 text-red-700 border-red-200',
  PRESELECCIONADA: 'bg-sky-50 text-sky-700 border-sky-200',
  PROPUESTA: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMADA: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DECLINADA: 'bg-red-50 text-red-700 border-red-200',
  CANCELADA: 'bg-gray-100 text-gray-500 border-gray-200',
  REALIZADA: 'bg-violet-50 text-violet-700 border-violet-200',
};

export const iniciales = (nombre: string): string =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase()).join('');

/** Insignia de estado (Borrador, Publicado, En revisión, Aprobada...). */
@Component({
  selector: 'app-estado-badge',
  template: `<span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium" [class]="clase()">{{ etiqueta() }}</span>`,
})
export class EstadoBadgeComponent {
  estado = input.required<string>();
  clase = () => ESTADO_CLASE[this.estado()] ?? 'bg-gray-100 text-gray-600 border-gray-200';
  etiqueta = () => ESTADO_LABEL[this.estado()] ?? this.estado();
}

/** Logo de la empresa; si no tiene, muestra sus iniciales. */
@Component({
  selector: 'app-logo-empresa',
  template: `
    @if (url()) {
      <img [src]="src()" [alt]="'Logo de ' + nombre()" class="object-contain rounded-lg border border-gray-200 bg-white" [style.width.px]="tam()" [style.height.px]="tam()" />
    } @else {
      <div class="flex items-center justify-center rounded-lg bg-gray-100 font-semibold text-gray-600" [style.width.px]="tam()" [style.height.px]="tam()">{{ ini() }}</div>
    }`,
})
export class LogoEmpresaComponent {
  nombre = input.required<string>();
  url = input<string | null>(null);
  tam = input(44);
  src = () => mediaUrl(this.url());
  ini = () => iniciales(this.nombre());
}

/** Contenedor global de notificaciones (toasts). */
@Component({
  selector: 'app-toast-host',
  template: `
    <div class="pointer-events-none fixed right-4 top-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="pointer-events-auto flex items-start justify-between gap-3 rounded-xl border bg-white p-3 text-sm shadow-lg"
             [class.border-emerald-200]="t.tipo === 'ok'" [class.border-red-200]="t.tipo === 'error'" [class.border-gray-200]="t.tipo === 'info'">
          <span [class.text-emerald-700]="t.tipo === 'ok'" [class.text-red-700]="t.tipo === 'error'">{{ t.texto }}</span>
          <button class="text-gray-400 hover:text-gray-600" (click)="toast.quitar(t.id)" aria-label="Cerrar">✕</button>
        </div>
      }
    </div>`,
})
export class ToastHostComponent {
  toast = inject(ToastService);
}

/** Banner del Escudo de Anonimato. */
@Component({
  selector: 'app-escudo',
  template: `
    <div class="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <svg class="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>
      <div class="text-sm">
        <p class="font-semibold text-emerald-900">Escudo de Anonimato activado</p>
        <p class="text-emerald-800">{{ texto() }}</p>
      </div>
    </div>`,
})
export class EscudoComponent {
  texto = input('La empresa solo evaluará tu propuesta: tu nombre, edad, universidad y datos personales permanecen ocultos.');
}

import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reto } from '../core/models';
import { IconComponent } from './icons';
import { DIFICULTAD_LABEL, EstadoBadgeComponent, LogoEmpresaComponent } from './ui';

/**
 * Tarjeta minimalista de un reto. UX: sin reloj de cuenta regresiva, solo una fecha limite amigable
 * (las pruebas con usuarios mostraron que el cronometro generaba ansiedad). Muestra la recompensa del reto.
 */
@Component({
  selector: 'app-reto-card',
  imports: [RouterLink, DatePipe, LogoEmpresaComponent, EstadoBadgeComponent, IconComponent],
  template: `
    <article class="card flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md" [class.ring-2]="reto().destacado" [class.ring-amber-300]="reto().destacado">
      <div class="flex items-start gap-3">
        <app-logo-empresa [nombre]="reto().empresaNombre" [url]="reto().empresaLogoUrl" [tam]="44" />
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-1 truncate text-sm font-semibold text-gray-900">
            <span class="truncate">{{ reto().empresaNombre }}</span>
            @if (reto().empresaVerificada) { <span class="text-emerald-600" title="Empresa verificada"><app-icon name="verified" [size]="16" /><span class="sr-only">Empresa verificada</span></span> }
          </p>
          <p class="truncate text-xs text-gray-500">{{ reto().empresaSector }}</p>
        </div>
        @if (guardable()) {
          <button type="button" class="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-700" (click)="alGuardar.emit(reto())"
                  [attr.aria-pressed]="!!reto().guardado" [attr.aria-label]="(reto().guardado ? 'Quitar de guardados: ' : 'Guardar: ') + reto().titulo">
            <svg width="20" height="20" viewBox="0 0 24 24" [attr.fill]="reto().guardado ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>
          </button>
        }
        @if (reto().destacado) { <span class="chip border-amber-200 bg-amber-50 text-amber-800">Destacado</span> }
      </div>

      <h3 class="mt-4 text-base font-semibold leading-snug text-gray-900">{{ reto().titulo }}</h3>
      <p class="mt-2 line-clamp-3 text-sm text-gray-600">{{ reto().descripcion }}</p>

      <div class="mt-4 flex flex-wrap gap-2">
        <span class="chip">{{ reto().categoria }}</span>
        <span class="chip">Dificultad {{ dif[reto().dificultad] }}</span>
        @if (reto().duracionHoras) { <span class="chip"><app-icon name="clock" [size]="12" /> &nbsp;~{{ reto().duracionHoras }} h</span> }
        @if (mostrarEstado()) { <app-estado-badge [estado]="reto().estado" /> }
      </div>

      <div class="mt-3 flex flex-wrap gap-1.5 text-xs font-medium text-emerald-800">
        <span class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1"><app-icon name="shieldcheck" [size]="13" /> Insignia</span>
        @if (reto().ofreceCertificado) { <span class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1"><app-icon name="award" [size]="13" /> Certificado</span> }
        @if (reto().ofreceEntrevista) { <span class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1"><app-icon name="video" [size]="13" /> Entrevista</span> }
      </div>

      <div class="mt-auto flex items-center justify-between gap-3 pt-5">
        <p class="text-xs text-gray-500">
          <span class="block">Cierre de convocatoria</span>
          <span class="font-semibold text-gray-800">{{ reto().fechaLimite | date: "EEEE d 'de' MMMM" }}</span>
        </p>
        @if (link()) { <a [routerLink]="link()" class="btn-primary shrink-0" [attr.aria-label]="accion() + ': ' + reto().titulo">{{ accion() }}</a> }
      </div>
    </article>`,
})
export class RetoCardComponent {
  reto = input.required<Reto>();
  link = input<string | unknown[] | null>(null);
  accion = input('Ver reto');
  mostrarEstado = input(false);
  guardable = input(false);
  alGuardar = output<Reto>();
  dif = DIFICULTAD_LABEL;
}

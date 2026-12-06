import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Certificado } from '../core/models';
import { LogoComponent } from './brand';
import { LogoEmpresaComponent } from './ui';

/** Diseno imprimible del certificado (se puede guardar como PDF desde el dialogo de impresion). */
@Component({
  selector: 'app-certificado',
  imports: [DatePipe, LogoComponent, LogoEmpresaComponent],
  template: `
    <section class="mx-auto w-full max-w-3xl rounded-2xl border-4 border-double border-emerald-700 bg-white p-8 text-center shadow-sm sm:p-12" [attr.aria-label]="'Certificado ' + c().codigo">
      <div class="flex justify-center"><app-logo [tam]="40" /></div>
      <p class="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-emerald-700">Certificado de experiencia</p>
      <p class="mt-6 text-gray-600">Se otorga a</p>
      <h2 class="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">{{ c().estudiante }}</h2>
      <p class="mx-auto mt-6 max-w-xl text-gray-700">por resolver satisfactoriamente el reto <strong class="text-gray-900">«{{ c().retoTitulo }}»</strong> del área de {{ c().categoria }}, evaluado a ciegas por
        <strong class="text-gray-900">{{ c().empresaNombre }}</strong>@if (c().puntaje !== null) { con un puntaje de <strong class="text-gray-900">{{ c().puntaje }}/100</strong> }.</p>
      <div class="mt-8 flex items-center justify-center gap-3"><app-logo-empresa [nombre]="c().empresaNombre" [url]="c().empresaLogoUrl" [tam]="44" /><span class="font-semibold text-gray-800">{{ c().empresaNombre }}</span></div>
      <div class="mt-8 grid gap-2 border-t border-gray-200 pt-6 text-sm text-gray-600 sm:grid-cols-2">
        <p>Emitido el {{ c().emitidoEn | date: "d 'de' MMMM 'de' y" }}</p>
        <p>Código: <strong class="text-gray-900">{{ c().codigo }}</strong></p>
      </div>
      <p class="mt-3 text-xs text-gray-500">Verifica su autenticidad en {{ origen }}/verificar/{{ c().codigo }}</p>
    </section>`,
})
export class CertificadoVistaComponent {
  c = input.required<Certificado>();
  origen = typeof location !== 'undefined' ? location.origin : '';
}

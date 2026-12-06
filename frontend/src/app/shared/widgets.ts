import { Component, input } from '@angular/core';
import { Par } from '../core/models';
import { IconComponent } from './icons';

@Component({
  selector: 'app-page-header',
  template: `
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{{ titulo() }}</h1>
        @if (subtitulo()) { <p class="mt-1 text-gray-600">{{ subtitulo() }}</p> }
      </div>
      <div class="flex flex-wrap gap-2"><ng-content /></div>
    </div>`,
})
export class PageHeaderComponent {
  titulo = input.required<string>();
  subtitulo = input<string>('');
}

const TONOS: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', sky: 'bg-sky-50 text-sky-700',
  rose: 'bg-rose-50 text-rose-700', violet: 'bg-violet-50 text-violet-700', gray: 'bg-gray-100 text-gray-600',
};

@Component({
  selector: 'app-stat',
  imports: [IconComponent],
  template: `
    <div class="card flex items-center gap-4 p-5">
      <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" [class]="tono()"><app-icon [name]="icono()" [size]="22" /></span>
      <div class="min-w-0">
        <p class="truncate text-sm text-gray-600">{{ etiqueta() }}</p>
        <p class="text-2xl font-bold leading-tight text-gray-900">{{ valor() }}</p>
        @if (nota()) { <p class="truncate text-xs text-gray-500">{{ nota() }}</p> }
      </div>
    </div>`,
})
export class StatComponent {
  etiqueta = input.required<string>();
  valor = input.required<string | number>();
  icono = input('chart');
  color = input<'emerald' | 'amber' | 'sky' | 'rose' | 'violet' | 'gray'>('emerald');
  nota = input('');
  tono = () => TONOS[this.color()];
}

@Component({
  selector: 'app-vacio',
  imports: [IconComponent],
  template: `
    <div class="card flex flex-col items-center px-6 py-12 text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400"><app-icon [name]="icono()" [size]="26" /></span>
      <h2 class="mt-4 text-base font-semibold text-gray-900">{{ titulo() }}</h2>
      @if (texto()) { <p class="mt-1 max-w-md text-sm text-gray-600">{{ texto() }}</p> }
      <div class="mt-5 flex gap-2"><ng-content /></div>
    </div>`,
})
export class VacioComponent {
  titulo = input.required<string>();
  texto = input('');
  icono = input('search');
}

/** Barras horizontales accesibles (cada barra tiene etiqueta y valor en texto). */
@Component({
  selector: 'app-barras',
  template: `
    <ul class="space-y-3">
      @for (i of items(); track i.etiqueta) {
        <li>
          <div class="mb-1 flex justify-between gap-3 text-sm"><span class="truncate text-gray-700">{{ i.etiqueta }}</span><span class="font-semibold text-gray-900">{{ i.valor }}</span></div>
          <div class="h-2.5 overflow-hidden rounded-full bg-gray-100"><div class="h-full rounded-full" [style.width.%]="ancho(i.valor)" [style.background]="color()"></div></div>
        </li>
      }
    </ul>`,
})
export class BarrasComponent {
  items = input.required<Par[]>();
  color = input('#059669');
  private maximo = () => Math.max(1, ...this.items().map(i => i.valor));
  ancho = (v: number) => Math.max(4, (v / this.maximo()) * 100);
}

/** Puntaje 0-100 con color segun el valor. */
@Component({
  selector: 'app-puntaje',
  template: `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" [class]="clase()">{{ valor() }}/100</span>`,
})
export class PuntajeComponent {
  valor = input.required<number>();
  clase = () => (this.valor() >= 80 ? 'bg-emerald-100 text-emerald-800' : this.valor() >= 60 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800');
}

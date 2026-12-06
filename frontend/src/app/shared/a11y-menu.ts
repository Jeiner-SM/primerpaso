import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { AccesibilidadService } from '../core/a11y.service';
import { IconComponent } from './icons';

/** Panel de accesibilidad: tamano de texto, alto contraste y reduccion de movimiento (se recuerda entre visitas). */
@Component({
  selector: 'app-a11y-menu',
  imports: [IconComponent],
  template: `
    <div class="relative">
      <button type="button" class="btn-ghost px-2.5" (click)="abierto.set(!abierto())" [attr.aria-expanded]="abierto()" aria-controls="panel-a11y" aria-label="Opciones de accesibilidad">
        <app-icon name="contrast" [size]="20" /><span class="hidden text-sm xl:inline">Accesibilidad</span>
      </button>
      @if (abierto()) {
        <div id="panel-a11y" role="group" aria-label="Opciones de accesibilidad" class="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-gray-200 bg-white p-4 text-sm shadow-xl">
          <p class="font-semibold text-gray-900">Accesibilidad</p>
          <div class="mt-3 flex items-center justify-between gap-2">
            <span class="text-gray-700">Tamaño del texto ({{ (a.escala() * 100).toFixed(0) }}%)</span>
            <span class="flex gap-1">
              <button type="button" class="btn-outline px-3 py-1.5" (click)="a.disminuir()" [disabled]="a.escala() <= 0.9" aria-label="Reducir tamaño del texto">A−</button>
              <button type="button" class="btn-outline px-3 py-1.5" (click)="a.aumentar()" [disabled]="a.escala() >= 1.4" aria-label="Aumentar tamaño del texto">A+</button>
            </span>
          </div>
          <label class="mt-3 flex cursor-pointer items-center justify-between gap-2 text-gray-700">Alto contraste
            <input type="checkbox" class="h-5 w-5 accent-emerald-700" [checked]="a.contraste()" (change)="a.alternarContraste()" /></label>
          <label class="mt-3 flex cursor-pointer items-center justify-between gap-2 text-gray-700">Reducir animaciones
            <input type="checkbox" class="h-5 w-5 accent-emerald-700" [checked]="a.sinMovimiento()" (change)="a.alternarMovimiento()" /></label>
          <button type="button" class="btn-ghost mt-3 w-full" (click)="a.restablecer()">Restablecer</button>
        </div>
      }
    </div>`,
})
export class A11yMenuComponent {
  a = inject(AccesibilidadService);
  abierto = signal(false);
  private el = inject(ElementRef<HTMLElement>);

  @HostListener('document:keydown.escape') cerrar() { this.abierto.set(false); }
  @HostListener('document:click', ['$event']) fuera(e: Event) { if (!this.el.nativeElement.contains(e.target)) this.abierto.set(false); }
}

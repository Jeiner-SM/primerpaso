import { Injectable, signal } from '@angular/core';

const KEY = 'pp_a11y';

/** Preferencias de accesibilidad persistentes: tamano de texto, alto contraste y reduccion de movimiento. */
@Injectable({ providedIn: 'root' })
export class AccesibilidadService {
  readonly escala = signal(1);
  readonly contraste = signal(false);
  readonly sinMovimiento = signal(false);

  constructor() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      if (typeof raw.escala === 'number') this.escala.set(Math.min(1.4, Math.max(0.9, raw.escala)));
      this.contraste.set(!!raw.contraste);
      this.sinMovimiento.set(!!raw.sinMovimiento);
    } catch { /* valores por defecto */ }
    this.aplicar();
  }

  aumentar() { this.cambiar(0.1); }
  disminuir() { this.cambiar(-0.1); }
  restablecer() { this.escala.set(1); this.contraste.set(false); this.sinMovimiento.set(false); this.aplicar(); }
  alternarContraste() { this.contraste.update(v => !v); this.aplicar(); }
  alternarMovimiento() { this.sinMovimiento.update(v => !v); this.aplicar(); }

  private cambiar(delta: number) {
    this.escala.update(v => Math.round(Math.min(1.4, Math.max(0.9, v + delta)) * 10) / 10);
    this.aplicar();
  }

  private aplicar() {
    const h = document.documentElement;
    h.style.fontSize = `${this.escala() * 100}%`;
    h.classList.toggle('alto-contraste', this.contraste());
    h.classList.toggle('sin-movimiento', this.sinMovimiento());
    try { localStorage.setItem(KEY, JSON.stringify({ escala: this.escala(), contraste: this.contraste(), sinMovimiento: this.sinMovimiento() })); } catch { /* ignorar */ }
  }
}

import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; tipo: 'ok' | 'error' | 'info'; texto: string; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  ok(texto: string) { this.push('ok', texto); }
  error(texto: string) { this.push('error', texto); }
  info(texto: string) { this.push('info', texto); }

  quitar(id: number) { this.toasts.update(l => l.filter(t => t.id !== id)); }

  private push(tipo: Toast['tipo'], texto: string) {
    const id = ++this.seq;
    this.toasts.update(l => [...l, { id, tipo, texto }]);
    setTimeout(() => this.quitar(id), 4500);
  }
}

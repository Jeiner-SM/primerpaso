import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Certificado } from '../../core/models';
import { LogoComponent } from '../../shared/brand';
import { IconComponent } from '../../shared/icons';
import { LogoEmpresaComponent } from '../../shared/ui';

/** Verificacion publica de certificados: cualquiera puede comprobar su autenticidad con el codigo. */
@Component({
  selector: 'app-verificar',
  imports: [FormsModule, DatePipe, RouterLink, LogoComponent, IconComponent, LogoEmpresaComponent],
  template: `
    <header class="border-b border-gray-200 bg-white"><div class="mx-auto flex max-w-3xl items-center justify-between px-4 py-3"><a routerLink="/" aria-label="PrimerPaso, inicio"><app-logo /></a><a routerLink="/" class="text-sm font-medium text-emerald-800 hover:underline">Ir al inicio</a></div></header>
    <main id="contenido" tabindex="-1" class="mx-auto max-w-3xl px-4 py-12 outline-none">
      <h1 class="text-3xl font-bold text-gray-900">Verificar certificado</h1>
      <p class="mt-2 text-gray-600">Ingresa el código que aparece en el certificado (formato PP-XXXX-XXXX).</p>
      <form class="mt-6 flex gap-2" (submit)="$event.preventDefault(); buscar()">
        <label for="cod" class="sr-only">Código del certificado</label>
        <input id="cod" class="input uppercase" name="cod" [(ngModel)]="codigo" placeholder="PP-XXXX-XXXX" autocomplete="off" />
        <button class="btn-primary shrink-0" [disabled]="!codigo.trim() || cargando()">{{ cargando() ? 'Buscando…' : 'Verificar' }}</button>
      </form>

      <div aria-live="polite" class="mt-8">
        @if (cert(); as c) {
          <section class="card overflow-hidden border-emerald-300">
            <div class="flex items-center gap-3 bg-emerald-700 px-6 py-4 text-white"><app-icon name="shieldcheck" [size]="26" /><div><p class="font-semibold">Certificado auténtico</p><p class="text-sm text-emerald-100">Código {{ c.codigo }}</p></div></div>
            <dl class="grid gap-5 p-6 sm:grid-cols-2">
              <div><dt class="text-sm text-gray-500">Otorgado a</dt><dd class="text-lg font-semibold text-gray-900">{{ c.estudiante }}</dd></div>
              <div><dt class="text-sm text-gray-500">Reto resuelto</dt><dd class="font-semibold text-gray-900">{{ c.retoTitulo }}</dd></div>
              <div><dt class="text-sm text-gray-500">Emitido por</dt><dd class="flex items-center gap-2 font-semibold text-gray-900"><app-logo-empresa [nombre]="c.empresaNombre" [url]="c.empresaLogoUrl" [tam]="28" />{{ c.empresaNombre }}</dd></div>
              <div><dt class="text-sm text-gray-500">Fecha de emisión</dt><dd class="font-semibold text-gray-900">{{ c.emitidoEn | date: "d 'de' MMMM 'de' y" }}</dd></div>
              <div><dt class="text-sm text-gray-500">Área</dt><dd class="font-semibold text-gray-900">{{ c.categoria }}</dd></div>
              @if (c.puntaje !== null) { <div><dt class="text-sm text-gray-500">Puntaje obtenido</dt><dd class="font-semibold text-gray-900">{{ c.puntaje }}/100</dd></div> }
            </dl>
          </section>
        }
        @if (noEncontrado()) {
          <div class="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900" role="alert"><p class="font-semibold">No encontramos un certificado con ese código.</p><p class="mt-1 text-sm">Revisa que esté bien escrito. Si crees que es un error, escríbenos desde la página principal.</p></div>
        }
      </div>
    </main>`,
})
export class VerificarComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  codigo = '';
  cargando = signal(false);
  cert = signal<Certificado | null>(null);
  noEncontrado = signal(false);

  ngOnInit() {
    const c = this.route.snapshot.paramMap.get('codigo');
    if (c) { this.codigo = c; this.consultar(c); }
  }

  buscar() {
    const c = this.codigo.trim().toUpperCase();
    if (c) this.router.navigate(['/verificar', c]).then(() => this.consultar(c));
  }

  private consultar(c: string) {
    this.cargando.set(true); this.cert.set(null); this.noEncontrado.set(false);
    this.api.verificarCertificado(c).subscribe({
      next: r => { this.cargando.set(false); this.cert.set(r); },
      error: () => { this.cargando.set(false); this.noEncontrado.set(true); },
    });
  }
}

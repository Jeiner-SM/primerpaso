import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Certificado } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { CertificadoVistaComponent } from '../../shared/certificado';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-certificados-estudiante',
  imports: [DatePipe, RouterLink, CertificadoVistaComponent, IconComponent, PageHeaderComponent, VacioComponent],
  template: `
    <div class="no-print"><app-page-header titulo="Mis certificados" subtitulo="Certificados de experiencia emitidos por empresas. Cada uno tiene un código verificable." /></div>
    @if (!cargando() && lista().length === 0) { <div class="no-print mt-8"><app-vacio titulo="Todavía no tienes certificados" texto="Las empresas pueden certificar tus soluciones aprobadas." icono="award"><a routerLink="/estudiante/retos" class="btn-primary">Explorar retos</a></app-vacio></div> }

    <div class="no-print mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      @for (c of lista(); track c.codigo) {
        <article class="card p-5" [class.ring-2]="sel()?.codigo === c.codigo" [class.ring-emerald-600]="sel()?.codigo === c.codigo">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><app-icon name="award" [size]="22" /></span>
          <h2 class="mt-3 font-semibold text-gray-900">{{ c.retoTitulo }}</h2>
          <p class="text-sm text-gray-600">{{ c.empresaNombre }} · {{ c.emitidoEn | date: "d 'de' MMM y" }}</p>
          <p class="mt-2 text-xs text-gray-500">Código <strong class="text-gray-800">{{ c.codigo }}</strong></p>
          <div class="mt-4 flex flex-wrap gap-2"><button type="button" class="btn-primary" (click)="sel.set(c)">Ver certificado</button><button type="button" class="btn-outline" (click)="copiar(c)"><app-icon name="link" [size]="16" /> Copiar enlace</button></div>
        </article>
      }
    </div>

    @if (sel(); as c) {
      <section class="mt-10" aria-label="Vista del certificado">
        <div class="no-print mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-semibold text-gray-900">Vista previa</h2>
          <div class="flex gap-2"><button type="button" class="btn-primary" (click)="imprimir()"><app-icon name="print" [size]="18" /> Imprimir / guardar PDF</button><button type="button" class="btn-ghost" (click)="sel.set(null)">Cerrar</button></div></div>
        <app-certificado [c]="c" />
      </section>
    }`,
})
export class CertificadosEstudianteComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  lista = signal<Certificado[]>([]);
  cargando = signal(true);
  sel = signal<Certificado | null>(null);

  ngOnInit() { this.api.certificadosEstudiante().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); if (l.length) this.sel.set(l[0]); }, error: () => this.cargando.set(false) }); }
  imprimir() { window.print(); }
  copiar(c: Certificado) {
    const url = `${location.origin}/verificar/${c.codigo}`;
    navigator.clipboard?.writeText(url).then(() => this.toast.ok('Enlace de verificación copiado'), () => this.toast.info(url));
  }
}

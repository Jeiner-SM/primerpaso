import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { Postulacion, Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { DIFICULTAD_LABEL, EscudoComponent, EstadoBadgeComponent, LogoEmpresaComponent } from '../../shared/ui';
import { PuntajeComponent } from '../../shared/widgets';

const MAX_MB = 10;

@Component({
  selector: 'app-reto-detalle',
  imports: [RouterLink, DatePipe, FormsModule, EscudoComponent, EstadoBadgeComponent, LogoEmpresaComponent, IconComponent, PuntajeComponent],
  template: `
    <nav aria-label="Ruta de navegación" class="text-sm text-gray-600"><a routerLink="/estudiante/retos" class="hover:underline">← Volver a los retos</a></nav>

    @if (reto(); as r) {
      <div class="mt-4"><app-escudo /></div>

      <div class="mt-6 grid gap-6 lg:grid-cols-3">
        <div class="space-y-6 lg:col-span-2">
          <section class="card p-6 sm:p-8">
            <div class="flex flex-wrap items-center gap-3">
              <app-logo-empresa [nombre]="r.empresaNombre" [url]="r.empresaLogoUrl" [tam]="52" />
              <div class="min-w-0 flex-1"><p class="flex items-center gap-1 font-semibold text-gray-900">{{ r.empresaNombre }}
                @if (r.empresaVerificada) { <span class="text-emerald-600"><app-icon name="verified" [size]="17" /><span class="sr-only">Empresa verificada</span></span> }</p>
                <p class="text-sm text-gray-600">{{ r.empresaSector }}</p></div>
              <button type="button" class="btn-outline" (click)="guardar(r)" [attr.aria-pressed]="!!r.guardado"><app-icon name="bookmark" [size]="18" /> {{ r.guardado ? 'Guardado' : 'Guardar' }}</button>
            </div>
            <h1 class="mt-5 text-3xl font-bold tracking-tight text-gray-900">{{ r.titulo }}</h1>
            <div class="mt-3 flex flex-wrap gap-2">
              <span class="chip">{{ r.categoria }}</span><span class="chip">Dificultad {{ dif[r.dificultad] }}</span>
              @if (r.duracionHoras) { <span class="chip">~{{ r.duracionHoras }} horas</span> }
            </div>

            <h2 class="mt-8 text-sm font-semibold uppercase tracking-wider text-gray-500">Caso de negocio</h2>
            <p class="mt-2 whitespace-pre-line text-gray-800">{{ r.descripcion }}</p>
            @if (r.entregable) { <h2 class="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-500">Qué debes entregar</h2><p class="mt-2 whitespace-pre-line text-gray-800">{{ r.entregable }}</p> }
            @if (r.criterios) { <h2 class="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-500">Cómo se evalúa</h2><p class="mt-2 whitespace-pre-line text-gray-800">{{ r.criterios }}</p> }
            @if (r.habilidades.length) { <h2 class="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-500">Habilidades que pondrás en práctica</h2>
              <div class="mt-2 flex flex-wrap gap-2">@for (h of r.habilidades; track h) { <span class="chip">{{ h }}</span> }</div> }
            @if (r.adjuntoNombre) { <h2 class="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-500">Recursos de la empresa</h2>
              <button type="button" class="btn-outline mt-2" (click)="descargarAdjunto(r)"><app-icon name="download" [size]="18" /> {{ r.adjuntoNombre }}</button> }
          </section>
        </div>

        <aside class="space-y-4">
          <section class="card p-5">
            <p class="text-sm text-gray-600">Cierre de convocatoria</p>
            <p class="mt-1 font-semibold text-gray-900">{{ r.fechaLimite | date: "EEEE d 'de' MMMM 'de' y" }}</p>
            <h2 class="mt-5 text-sm font-semibold text-gray-900">Lo que ganas al aprobar</h2>
            <ul class="mt-2 space-y-2 text-sm text-gray-700">
              <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="shieldcheck" [size]="18" /></span> Insignia validada por la empresa</li>
              <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="medal" [size]="18" /></span> Avance hacia nuevos logros</li>
              @if (r.ofreceCertificado) { <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="award" [size]="18" /></span> Certificado verificable</li> }
              @if (r.ofreceEntrevista) { <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="video" [size]="18" /></span> Posible entrevista directa</li> }
            </ul>
          </section>

          @if (mia(); as p) {
            <section class="card p-5">
              <div class="flex items-center justify-between"><h2 class="font-semibold text-gray-900">Tu solución</h2><app-estado-badge [estado]="p.estado" /></div>
              <p class="mt-2 text-sm text-gray-600">Enviada el {{ p.enviadoEn | date: "d 'de' MMMM, HH:mm" }}</p>
              <p class="mt-1 truncate text-sm text-gray-800">{{ p.archivoNombre }}</p>
              @if (p.estado === 'ENVIADA') { <p class="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">La empresa la está revisando, sin conocer tu identidad.</p> }
              @if (p.puntaje !== null) {
                <div class="mt-4"><div class="flex items-center justify-between"><p class="text-sm font-medium text-gray-900">Puntaje</p><app-puntaje [valor]="p.puntaje" /></div>
                  <dl class="mt-3 space-y-2 text-sm">@for (c of criterios(p); track c.n) { <div class="flex items-center justify-between gap-3"><dt class="text-gray-600">{{ c.n }}</dt><dd class="font-semibold text-gray-900">{{ c.v }}/5</dd></div> }</dl></div>
              }
              @if (p.feedback) { <div class="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-800"><p class="mb-1 font-semibold">Feedback de la empresa</p>{{ p.feedback }}</div> }
              @if (p.estado === 'APROBADA') { <p class="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">🏅 ¡Ganaste una insignia! Ya aparece en tu Nuevo CV.</p> }
              @if (p.certificadoCodigo) { <a [routerLink]="['/estudiante/certificados']" class="btn-outline mt-3 w-full"><app-icon name="award" [size]="18" /> Ver mi certificado</a> }
              @if (p.entrevista; as e) {
                <div class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
                  <p class="flex items-center justify-between font-semibold text-emerald-900">Invitación a entrevista <app-estado-badge [estado]="e.estado" /></p>
                  <p class="mt-1 text-emerald-900">{{ e.fechaHora | date: "EEEE d 'de' MMMM, HH:mm" }} · {{ e.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial' }}</p>
                  @if (e.estado === 'PROPUESTA') { <a routerLink="/estudiante/entrevistas" class="btn-primary mt-3 w-full">Responder invitación</a> }
                </div>
              }
            </section>
          } @else if (r.vencido || r.estado !== 'PUBLICADO') {
            <section class="card p-5 text-sm text-gray-700">La convocatoria de este reto ya cerró.</section>
          } @else {
            <form class="card space-y-4 p-5" (submit)="$event.preventDefault(); enviar(r)">
              <h2 class="font-semibold text-gray-900">Sube tu solución</h2>
              <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700" role="note">
                <p class="font-semibold">Especificaciones del entregable</p>
                <p class="mt-1">Formato: <strong>1 archivo PDF o ZIP</strong>, máximo <strong>{{ maxMb }} MB</strong>.</p>
              </div>
              <div><label class="label" for="archivo">Archivo</label>
                <input id="archivo" type="file" class="input" accept=".pdf,.zip" (change)="onFile($event)" aria-describedby="err-archivo" />
                <p id="err-archivo" class="field-error" role="alert">{{ errorArchivo() }}</p></div>
              <div><label class="label" for="coment">Notas para la empresa (opcional)</label>
                <textarea id="coment" rows="3" class="input" name="comentario" [(ngModel)]="comentario" maxlength="1000" placeholder="No incluyas tu nombre ni datos personales"></textarea></div>
              <button class="btn-primary w-full py-3" [disabled]="!archivo || enviando()">{{ enviando() ? 'Enviando…' : 'Enviar solución' }}</button>
              <p class="text-xs text-gray-500">Solo puedes enviar una solución por reto.</p>
            </form>
          }
        </aside>
      </div>
    } @else { <p class="mt-10 text-center text-gray-500" role="status">Cargando…</p> }`,
})
export class RetoDetalleComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  maxMb = MAX_MB;
  dif = DIFICULTAD_LABEL;
  reto = signal<Reto | null>(null);
  mia = signal<Postulacion | null>(null);
  enviando = signal(false);
  errorArchivo = signal('');
  archivo: File | null = null;
  comentario = '';
  private id = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit() {
    this.api.reto(this.id).subscribe({ next: r => this.reto.set(r), error: e => this.toast.error(mensajeError(e, 'No se encontró el reto.')) });
    this.cargarMia();
  }
  private cargarMia() { this.api.miPostulacion(this.id).subscribe(p => this.mia.set(p)); }
  criterios = (p: Postulacion) => [{ n: 'Calidad técnica', v: p.calidad }, { n: 'Creatividad', v: p.creatividad }, { n: 'Claridad', v: p.claridad }];

  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.archivo = null; this.errorArchivo.set('');
    if (!f) return;
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'zip') { this.errorArchivo.set('Solo se aceptan archivos .pdf o .zip.'); return; }
    if (f.size > MAX_MB * 1024 * 1024) { this.errorArchivo.set(`El archivo supera los ${MAX_MB} MB.`); return; }
    this.archivo = f;
  }

  enviar(r: Reto) {
    if (!this.archivo) return;
    this.enviando.set(true);
    this.api.postular(r.id, this.archivo, this.comentario).subscribe({
      next: () => { this.enviando.set(false); this.toast.ok('¡Solución enviada! La empresa la evaluará a ciegas.'); this.cargarMia(); this.api.reto(r.id).subscribe(x => this.reto.set(x)); },
      error: e => { this.enviando.set(false); this.toast.error(mensajeError(e)); },
    });
  }

  guardar(r: Reto) {
    this.api.alternarGuardado(r.id).subscribe(x => { this.reto.set({ ...r, guardado: x.guardado }); this.toast.ok(x.guardado ? 'Reto guardado' : 'Reto quitado de guardados'); });
  }

  descargarAdjunto(r: Reto) {
    this.api.descargarAdjuntoEstudiante(r.id, r.adjuntoNombre ?? 'recurso').subscribe({ error: e => this.toast.error(mensajeError(e, 'No se pudo descargar el archivo.')) });
  }
}

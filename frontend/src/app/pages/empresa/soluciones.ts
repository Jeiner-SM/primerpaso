import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { EstadoPostulacion, Modalidad, PostulacionAnonima, Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { EscudoComponent, EstadoBadgeComponent } from '../../shared/ui';
import { PageHeaderComponent, PuntajeComponent, VacioComponent } from '../../shared/widgets';

interface Rubrica { calidad: number; creatividad: number; claridad: number; feedback: string; }

/** Evaluacion a ciegas con rubrica. Tras APROBAR se revela el candidato y se habilitan certificado y entrevista. */
@Component({
  selector: 'app-soluciones',
  imports: [RouterLink, DatePipe, FormsModule, EscudoComponent, EstadoBadgeComponent, IconComponent, PageHeaderComponent, PuntajeComponent, VacioComponent],
  template: `
    <a routerLink="/empresa/retos" class="text-sm text-gray-600 hover:underline">← Volver a mis retos</a>
    <div class="mt-3"><app-page-header [titulo]="reto()?.titulo ?? 'Soluciones'" [subtitulo]="lista().length + ' soluciones recibidas'" /></div>
    <div class="mt-5"><app-escudo texto="Evaluación a ciegas: ves solo el código anónimo y el entregable. La identidad del candidato se revela únicamente cuando apruebas su solución." /></div>

    <div class="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por estado">
      @for (f of filtros; track f.v) {
        <button type="button" role="tab" [attr.aria-selected]="filtro() === f.v" class="rounded-full border px-4 py-1.5 text-sm font-medium"
                [class]="filtro() === f.v ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'" (click)="filtro.set(f.v)">{{ f.t }} ({{ cuenta(f.v) }})</button>
      }
    </div>

    @if (!cargando() && lista().length === 0) { <div class="mt-6"><app-vacio titulo="Aún no hay soluciones" texto="Cuando los estudiantes envíen sus entregables aparecerán aquí." icono="send" /></div> }
    <div class="mt-6 space-y-5">
      @for (p of visibles(); track p.id) {
        <article class="card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div><p class="text-lg font-bold text-gray-900">{{ p.codigoAnonimo }}</p><p class="text-sm text-gray-600">Enviada el {{ p.enviadoEn | date: "d 'de' MMMM, HH:mm" }}</p></div>
            <div class="flex items-center gap-2">@if (p.puntaje !== null) { <app-puntaje [valor]="p.puntaje" /> }<app-estado-badge [estado]="p.estado" />
              <button type="button" class="btn-outline" (click)="descargar(p)"><app-icon name="download" [size]="17" /> Descargar</button></div>
          </div>
          @if (p.comentario) { <p class="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800"><span class="font-semibold">Notas del candidato: </span>{{ p.comentario }}</p> }

          @if (p.estado === 'ENVIADA' || p.estado === 'PRESELECCIONADA') {
            <div class="mt-5 border-t border-gray-100 pt-5">
              <h3 class="font-semibold text-gray-900">Rúbrica de evaluación</h3>
              <div class="mt-3 grid gap-4 sm:grid-cols-3">
                @for (c of criterios; track c.k) {
                  <div><label class="label" [for]="c.k + p.id">{{ c.t }}: <strong>{{ rub(p.id)[c.k] }}/5</strong></label>
                    <input [id]="c.k + p.id" type="range" min="1" max="5" step="1" class="w-full accent-emerald-700" [(ngModel)]="rub(p.id)[c.k]" /></div>
                }
              </div>
              <p class="mt-2 text-sm text-gray-700">Puntaje resultante: <app-puntaje [valor]="puntaje(p.id)" /></p>
              <label class="label mt-4" [for]="'fb' + p.id">Feedback para el estudiante (obligatorio)</label>
              <textarea [id]="'fb' + p.id" rows="3" class="input" maxlength="2000" [(ngModel)]="rub(p.id).feedback" placeholder="Qué hizo bien y qué puede mejorar…"></textarea>
              <div class="mt-4 flex flex-wrap gap-3">
                <button type="button" class="btn-primary" [disabled]="!rub(p.id).feedback.trim()" (click)="evaluar(p, 'APROBADA')"><app-icon name="check" [size]="17" /> Aprobar</button>
                @if (p.estado === 'ENVIADA') { <button type="button" class="btn-outline" [disabled]="!rub(p.id).feedback.trim()" (click)="evaluar(p, 'PRESELECCIONADA')">Preseleccionar</button> }
                <button type="button" class="btn-danger" [disabled]="!rub(p.id).feedback.trim()" (click)="evaluar(p, 'RECHAZADA')">Rechazar</button>
              </div>
            </div>
          } @else {
            <div class="mt-4 grid gap-4 sm:grid-cols-3">
              <p class="text-sm text-gray-700"><span class="block text-gray-500">Calidad técnica</span><strong>{{ p.calidad }}/5</strong></p>
              <p class="text-sm text-gray-700"><span class="block text-gray-500">Creatividad</span><strong>{{ p.creatividad }}/5</strong></p>
              <p class="text-sm text-gray-700"><span class="block text-gray-500">Claridad</span><strong>{{ p.claridad }}/5</strong></p>
            </div>
            <p class="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800"><span class="font-semibold">Tu feedback: </span>{{ p.feedback }}</p>
          }

          @if (p.estado === 'APROBADA' && p.candidato; as c) {
            <div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <p class="flex items-center gap-2 font-semibold text-emerald-900"><app-icon name="eye" [size]="18" /> Identidad revelada tras la aprobación</p>
              <dl class="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt class="text-emerald-800">Nombre</dt><dd class="font-semibold text-gray-900">{{ c.nombre }}</dd></div>
                <div><dt class="text-emerald-800">Correo</dt><dd class="font-semibold text-gray-900"><a [href]="'mailto:' + c.email" class="underline">{{ c.email }}</a></dd></div>
                @if (c.carrera) { <div><dt class="text-emerald-800">Carrera</dt><dd class="font-semibold text-gray-900">{{ c.carrera }}</dd></div> }
                @if (c.ciudad) { <div><dt class="text-emerald-800">Ciudad</dt><dd class="font-semibold text-gray-900">{{ c.ciudad }}</dd></div> }
              </dl>
              <div class="mt-4 flex flex-wrap items-center gap-3">
                @if (p.certificadoCodigo) { <span class="chip border-emerald-300 bg-white text-emerald-900"><app-icon name="award" [size]="14" />&nbsp;Certificado {{ p.certificadoCodigo }}</span> }
                @else { <button type="button" class="btn-outline" (click)="certificar(p)"><app-icon name="award" [size]="17" /> Emitir certificado</button> }
                @if (p.entrevista; as e) { <span class="chip border-emerald-300 bg-white text-emerald-900"><app-icon name="calendar" [size]="14" />&nbsp;Entrevista {{ e.fechaHora | date: "d MMM, HH:mm" }} · <app-estado-badge [estado]="e.estado" /></span> }
                @if (!p.entrevista || p.entrevista.estado === 'DECLINADA' || p.entrevista.estado === 'CANCELADA' || p.entrevista.estado === 'REALIZADA') { <button type="button" class="btn-primary" (click)="abrirEntrevista(p.id)"><app-icon name="video" [size]="17" /> Programar entrevista</button> }
              </div>

              @if (formEntrevista() === p.id) {
                <form class="mt-5 grid gap-4 rounded-xl bg-white p-5 sm:grid-cols-2" (submit)="$event.preventDefault(); proponer(p)">
                  <div><label class="label" [for]="'fh' + p.id">Fecha y hora</label><input [id]="'fh' + p.id" type="datetime-local" class="input" name="fh" [(ngModel)]="ef.fechaHora" [min]="ahora" required /></div>
                  <div><label class="label" [for]="'mo' + p.id">Modalidad</label><select [id]="'mo' + p.id" class="input" name="mo" [(ngModel)]="ef.modalidad"><option value="VIRTUAL">Virtual</option><option value="PRESENCIAL">Presencial</option></select></div>
                  <div class="sm:col-span-2"><label class="label" [for]="'lu' + p.id">{{ ef.modalidad === 'VIRTUAL' ? 'Enlace de la reunión' : 'Dirección' }}</label><input [id]="'lu' + p.id" class="input" name="lu" [(ngModel)]="ef.lugarOEnlace" required maxlength="300" /></div>
                  <div class="sm:col-span-2"><label class="label" [for]="'ms' + p.id">Mensaje para el candidato (opcional)</label><textarea [id]="'ms' + p.id" rows="2" class="input" name="ms" [(ngModel)]="ef.mensaje" maxlength="1000"></textarea></div>
                  <div class="flex gap-3 sm:col-span-2"><button class="btn-primary" [disabled]="!ef.fechaHora || !ef.lugarOEnlace.trim()">Enviar invitación</button><button type="button" class="btn-ghost" (click)="formEntrevista.set(null)">Cancelar</button></div>
                </form>
              }
            </div>
          }
        </article>
      }
    </div>`,
})
export class SolucionesComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private id = Number(this.route.snapshot.paramMap.get('id'));

  reto = signal<Reto | null>(null);
  lista = signal<PostulacionAnonima[]>([]);
  cargando = signal(true);
  filtro = signal('TODAS');
  formEntrevista = signal<number | null>(null);
  ahora = new Date().toISOString().slice(0, 16);
  ef = { fechaHora: '', modalidad: 'VIRTUAL' as Modalidad, lugarOEnlace: '', mensaje: '' };
  private rubricas: Record<number, Rubrica> = {};

  criterios: { k: 'calidad' | 'creatividad' | 'claridad'; t: string }[] = [{ k: 'calidad', t: 'Calidad técnica' }, { k: 'creatividad', t: 'Creatividad' }, { k: 'claridad', t: 'Claridad' }];
  filtros = [{ v: 'TODAS', t: 'Todas' }, { v: 'ENVIADA', t: 'Por evaluar' }, { v: 'PRESELECCIONADA', t: 'Preseleccionadas' }, { v: 'APROBADA', t: 'Aprobadas' }, { v: 'RECHAZADA', t: 'Rechazadas' }];
  visibles = computed(() => (this.filtro() === 'TODAS' ? this.lista() : this.lista().filter(p => p.estado === this.filtro())));
  cuenta = (v: string) => (v === 'TODAS' ? this.lista().length : this.lista().filter(p => p.estado === v).length);

  /** Estado de la rubrica por solucion (se crea la primera vez que se muestra). */
  rub(id: number): Rubrica { return (this.rubricas[id] ??= { calidad: 3, creatividad: 3, claridad: 3, feedback: '' }); }
  puntaje(id: number) { const r = this.rub(id); return Math.round(((r.calidad + r.creatividad + r.claridad) / 3) * 20); }

  ngOnInit() {
    this.api.retoEmpresa(this.id).subscribe({ next: r => this.reto.set(r), error: e => this.toast.error(mensajeError(e)) });
    this.api.postulacionesDeReto(this.id).subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) });
  }

  private actualizar(n: PostulacionAnonima) { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); }

  evaluar(p: PostulacionAnonima, estado: EstadoPostulacion) {
    const txt = { APROBADA: '¿Aprobar esta solución? Se otorgará una insignia al estudiante y se revelará su identidad.', PRESELECCIONADA: '¿Preseleccionar esta solución?', RECHAZADA: '¿Rechazar esta solución?', ENVIADA: '' }[estado];
    if (!confirm(txt)) return;
    const r = this.rub(p.id);
    this.api.evaluar(p.id, { estado, feedback: r.feedback.trim(), calidad: r.calidad, creatividad: r.creatividad, claridad: r.claridad }).subscribe({
      next: n => { this.actualizar(n); this.toast.ok('Evaluación guardada'); },
      error: e => this.toast.error(mensajeError(e)),
    });
  }

  certificar(p: PostulacionAnonima) {
    this.api.emitirCertificado(p.id).subscribe({
      next: c => { this.actualizar({ ...p, certificadoCodigo: c.codigo }); this.toast.ok('Certificado emitido: ' + c.codigo); },
      error: e => this.toast.error(mensajeError(e)),
    });
  }

  abrirEntrevista(id: number) { this.ef = { fechaHora: '', modalidad: 'VIRTUAL', lugarOEnlace: '', mensaje: '' }; this.formEntrevista.set(id); }

  proponer(p: PostulacionAnonima) {
    this.api.proponerEntrevista(p.id, this.ef).subscribe({
      next: e => { this.actualizar({ ...p, entrevista: e }); this.formEntrevista.set(null); this.toast.ok('Invitación enviada al candidato'); },
      error: e => this.toast.error(mensajeError(e)),
    });
  }

  descargar(p: PostulacionAnonima) { this.api.descargarSolucion(p.id, p.codigoAnonimo).subscribe({ error: e => this.toast.error(mensajeError(e, 'No se pudo descargar.')) }); }
}

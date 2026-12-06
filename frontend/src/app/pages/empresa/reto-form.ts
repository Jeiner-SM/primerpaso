import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AREAS } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { Dificultad, Reto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { PageHeaderComponent } from '../../shared/widgets';

/** Crear / editar reto. /retos/nuevo crea; /retos/:id/editar edita. */
@Component({
  selector: 'app-reto-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent],
  template: `
    <a routerLink="/empresa/retos" class="text-sm text-gray-600 hover:underline">← Volver a mis retos</a>
    <div class="mt-3"><app-page-header [titulo]="id ? 'Editar reto' : 'Crear reto'" subtitulo="Define un problema real y acotado. Los estudiantes lo resolverán y tú lo evaluarás a ciegas." /></div>

    <form class="mt-6 grid gap-6 lg:grid-cols-3" [formGroup]="form" (ngSubmit)="guardar(false)" novalidate>
      <div class="space-y-6 lg:col-span-2">
        <section class="card space-y-5 p-6">
          <h2 class="font-semibold text-gray-900">El reto</h2>
          <div><label class="label" for="titulo">Título</label><input id="titulo" class="input" formControlName="titulo" maxlength="200" />
            @if (inv('titulo')) { <p class="field-error">Obligatorio.</p> }</div>
          <div><label class="label" for="desc">Caso de negocio</label>
            <textarea id="desc" rows="6" class="input" formControlName="descripcion" maxlength="4000" placeholder="Explica el contexto, el problema y el objetivo."></textarea>
            @if (inv('descripcion')) { <p class="field-error">Obligatorio.</p> }</div>
          <div><label class="label" for="entr">Qué debe entregar el estudiante</label>
            <textarea id="entr" rows="3" class="input" formControlName="entregable" maxlength="1000" placeholder="Ej.: Un PDF de máximo 3 páginas con tu propuesta y el análisis que la respalda."></textarea></div>
          <div><label class="label" for="crit">Criterios de evaluación</label>
            <textarea id="crit" rows="3" class="input" formControlName="criterios" maxlength="1000" placeholder="Ej.: Calidad técnica, creatividad y claridad (rúbrica de 1 a 5)."></textarea></div>
        </section>
      </div>

      <div class="space-y-6">
        <section class="card space-y-5 p-6">
          <h2 class="font-semibold text-gray-900">Detalles</h2>
          <div><label class="label" for="cat">Área</label><select id="cat" class="input" formControlName="categoria"><option value="">Selecciona…</option>@for (a of areas; track a) { <option [value]="a">{{ a }}</option> }</select>
            @if (inv('categoria')) { <p class="field-error">Elige un área.</p> }</div>
          <div><label class="label" for="dif">Dificultad</label><select id="dif" class="input" formControlName="dificultad"><option value="BASICA">Básica</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select></div>
          <div><label class="label" for="fecha">Fecha límite</label><input id="fecha" type="date" class="input" formControlName="fechaLimite" [min]="hoy" />
            @if (inv('fechaLimite')) { <p class="field-error">Elige una fecha futura.</p> }</div>
          <div><label class="label" for="dur">Duración estimada (horas)</label><input id="dur" type="number" min="1" max="200" class="input" formControlName="duracionHoras" /></div>
          <div><label class="label" for="hab">Habilidades (separadas por coma)</label><input id="hab" class="input" formControlName="habilidades" maxlength="300" placeholder="SQL, Excel, Análisis" /></div>
        </section>

        <section class="card space-y-4 p-6">
          <h2 class="font-semibold text-gray-900">Recompensas</h2>
          <p class="text-sm text-gray-600">Aprobar el reto siempre otorga una insignia. Indica qué más ofreces:</p>
          <label class="flex items-center gap-3 text-sm text-gray-800"><input type="checkbox" class="h-5 w-5 accent-emerald-700" formControlName="ofreceCertificado" /> Certificado de experiencia verificable</label>
          <label class="flex items-center gap-3 text-sm text-gray-800"><input type="checkbox" class="h-5 w-5 accent-emerald-700" formControlName="ofreceEntrevista" /> Entrevista directa a los mejores</label>
        </section>

        <section class="card p-6"><label class="label" for="adj">Archivo del caso (opcional)</label>
          <input id="adj" type="file" class="input" accept=".pdf,.zip,.xlsx,.csv,.docx" (change)="onFile($event)" />
          <p class="mt-2 text-xs text-gray-600">PDF, ZIP, XLSX, CSV o DOCX · máx. 10 MB. @if (actual()) { Actual: <strong>{{ actual() }}</strong> (se reemplaza si subes otro). }</p></section>
      </div>

      <div class="flex flex-wrap gap-3 lg:col-span-3">
        <button class="btn-outline" type="submit" [disabled]="guardando()">{{ id ? 'Guardar cambios' : 'Guardar borrador' }}</button>
        @if (!id || estado() === 'BORRADOR') { <button class="btn-primary" type="button" [disabled]="guardando()" (click)="guardar(true)">{{ id ? 'Guardar y publicar' : 'Publicar ahora' }}</button> }
      </div>
    </form>`,
})
export class RetoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  areas = AREAS;
  hoy = new Date().toISOString().slice(0, 10);
  id = Number(this.route.snapshot.paramMap.get('id')) || null;
  guardando = signal(false);
  actual = signal<string | null>(null);
  estado = signal<Reto['estado']>('BORRADOR');
  archivo: File | null = null;

  form = this.fb.nonNullable.group({
    titulo: ['', Validators.required], descripcion: ['', Validators.required], categoria: ['', Validators.required],
    dificultad: ['MEDIA' as Dificultad], fechaLimite: ['', Validators.required], entregable: [''], criterios: [''],
    habilidades: [''], duracionHoras: [null as number | null], ofreceCertificado: [true], ofreceEntrevista: [false],
  });
  inv = (c: 'titulo' | 'descripcion' | 'categoria' | 'fechaLimite') => this.form.controls[c].touched && this.form.controls[c].invalid;

  ngOnInit() {
    if (!this.id) return;
    this.api.retoEmpresa(this.id).subscribe({
      next: r => {
        this.form.patchValue({ ...r, entregable: r.entregable ?? '', criterios: r.criterios ?? '', habilidades: r.habilidades.join(', '), duracionHoras: r.duracionHoras });
        this.actual.set(r.adjuntoNombre); this.estado.set(r.estado);
      },
      error: e => { this.toast.error(mensajeError(e)); this.router.navigate(['/empresa/retos']); },
    });
  }

  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    if (f && f.size > 10 * 1024 * 1024) { this.toast.error('El archivo supera los 10 MB.'); (ev.target as HTMLInputElement).value = ''; this.archivo = null; return; }
    this.archivo = f;
  }

  guardar(publicar: boolean) {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Revisa los campos obligatorios.'); return; }
    this.guardando.set(true);
    const data = { ...this.form.getRawValue(), publicar };
    const op = this.id ? this.api.actualizarReto(this.id, data, this.archivo) : this.api.crearReto(data, this.archivo);
    op.subscribe({
      next: () => { this.toast.ok(publicar ? 'Reto publicado' : 'Reto guardado'); this.router.navigate(['/empresa/retos']); },
      error: e => { this.guardando.set(false); this.toast.error(mensajeError(e)); },
    });
  }
}

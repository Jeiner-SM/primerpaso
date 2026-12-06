import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { AREAS, SECTORES } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { Habilidad } from '../../core/models';
import { LogoComponent } from '../../shared/brand';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, LogoComponent],
  template: `
    <main id="contenido" tabindex="-1" class="min-h-screen bg-gray-50 px-4 py-10 outline-none">
      <div class="mx-auto w-full max-w-2xl">
        <a routerLink="/" class="mb-6 flex justify-center" aria-label="PrimerPaso, inicio"><app-logo /></a>
        <div class="card p-6 sm:p-8">
          <h1 class="text-xl font-semibold text-gray-900">Crea tu cuenta</h1>
          <div class="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 text-sm font-medium" role="tablist">
            <button type="button" role="tab" class="rounded-lg py-2" [class.bg-white]="tipo() === 'estudiante'" [class.shadow-sm]="tipo() === 'estudiante'" (click)="tipo.set('estudiante')">Soy estudiante</button>
            <button type="button" role="tab" class="rounded-lg py-2" [class.bg-white]="tipo() === 'empresa'" [class.shadow-sm]="tipo() === 'empresa'" (click)="tipo.set('empresa')">Soy empresa</button>
          </div>
          @if (error()) { <p class="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{{ error() }}</p> }

          @if (tipo() === 'estudiante') {
            <p class="mt-4 text-sm text-gray-500">Sin experiencia laboral: solo tus datos básicos, intereses y habilidades.</p>
            <form [formGroup]="fe" (ngSubmit)="registrarEstudiante()" class="mt-5 space-y-4" novalidate>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="nombres">Nombres</label><input id="nombres" class="input" formControlName="nombres" />
                  @if (fe.controls.nombres.touched && fe.controls.nombres.invalid) { <p class="field-error">Obligatorio.</p> }</div>
                <div><label class="label" for="apellidos">Apellidos</label><input id="apellidos" class="input" formControlName="apellidos" />
                  @if (fe.controls.apellidos.touched && fe.controls.apellidos.invalid) { <p class="field-error">Obligatorio.</p> }</div>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="emailE">Correo</label><input id="emailE" type="email" class="input" formControlName="email" />
                  @if (fe.controls.email.touched && fe.controls.email.invalid) { <p class="field-error">Correo inválido.</p> }</div>
                <div><label class="label" for="passE">Contraseña</label><input id="passE" type="password" class="input" formControlName="password" autocomplete="new-password" />
                  @if (fe.controls.password.touched && fe.controls.password.invalid) { <p class="field-error">Mínimo 8 caracteres.</p> }</div>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="fnac">Fecha de nacimiento</label><input id="fnac" type="date" class="input" formControlName="fechaNacimiento" /></div>
                <div><label class="label" for="carrera">Carrera o estudios</label><input id="carrera" class="input" formControlName="carrera" placeholder="Ej. Ingeniería de Sistemas" /></div>
              </div>
              <div>
                <p class="label">Áreas de interés</p>
                <div class="flex flex-wrap gap-2">
                  @for (a of areas; track a) {
                    <button type="button" class="rounded-full border px-3 py-1.5 text-sm" [class]="areasSel().has(a) ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300 bg-white text-gray-700'" (click)="toggleArea(a)">{{ a }}</button>
                  }
                </div>
                @if (intentoEst() && areasSel().size === 0) { <p class="field-error">Elige al menos un área.</p> }
              </div>
              <div>
                <p class="label">Habilidades técnicas (opcional)</p>
                @for (h of habilidades(); track $index) {
                  <div class="mb-2 flex items-center gap-3">
                    <input class="input" placeholder="Ej. Python" [value]="h.nombre" (input)="setHabNombre($index, $any($event.target).value)" [attr.aria-label]="'Habilidad ' + ($index + 1)" />
                    <input type="range" min="1" max="100" class="w-40 accent-emerald-700" [value]="h.nivel" (input)="setHabNivel($index, $any($event.target).value)" [attr.aria-label]="'Nivel de la habilidad ' + ($index + 1)" />
                    <span class="w-10 text-sm text-gray-500">{{ h.nivel }}%</span>
                    <button type="button" class="btn-ghost px-2" (click)="quitarHab($index)" aria-label="Quitar habilidad">✕</button>
                  </div>
                }
                <button type="button" class="btn-outline" (click)="agregarHab()">+ Agregar habilidad</button>
              </div>
              <button class="btn-primary w-full" [disabled]="cargando()">{{ cargando() ? 'Creando cuenta…' : 'Crear cuenta de estudiante' }}</button>
            </form>
          } @else {
            <p class="mt-4 text-sm text-gray-500">Publica retos reales y descubre talento evaluando solo el trabajo entregado.</p>
            <form [formGroup]="fm" (ngSubmit)="registrarEmpresa()" class="mt-5 space-y-4" novalidate>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="razon">Razón social</label><input id="razon" class="input" formControlName="razonSocial" />
                  @if (fm.controls.razonSocial.touched && fm.controls.razonSocial.invalid) { <p class="field-error">Obligatorio.</p> }</div>
                <div><label class="label" for="ruc">RUC</label><input id="ruc" class="input" formControlName="ruc" maxlength="11" inputmode="numeric" />
                  @if (fm.controls.ruc.touched && fm.controls.ruc.invalid) { <p class="field-error">El RUC debe tener 11 dígitos.</p> }</div>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="sector">Sector</label>
                  <select id="sector" class="input" formControlName="sector"><option value="">Selecciona…</option>@for (s of sectores; track s) { <option [value]="s">{{ s }}</option> }</select>
                  @if (fm.controls.sector.touched && fm.controls.sector.invalid) { <p class="field-error">Elige un sector.</p> }</div>
                <div><label class="label" for="web">Sitio web</label><input id="web" class="input" formControlName="sitioWeb" placeholder="https://" /></div>
              </div>
              <div><label class="label" for="ciudad">Ciudad</label><input id="ciudad" class="input" formControlName="ciudad" placeholder="Lima" /></div>
              <div><label class="label" for="desc">Descripción corporativa</label><textarea id="desc" rows="3" class="input" formControlName="descripcion" maxlength="2000"></textarea></div>
              <div><label class="label" for="logo">Logo (PNG, JPG o WEBP, máx. 2 MB)</label>
                <input id="logo" type="file" accept=".png,.jpg,.jpeg,.webp" class="input" (change)="onLogo($event)" />
                @if (logoPreview()) { <img [src]="logoPreview()" alt="Vista previa del logo" class="mt-2 h-16 rounded-lg border border-gray-200" /> }
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="contacto">Nombre de contacto</label><input id="contacto" class="input" formControlName="nombreContacto" />
                  @if (fm.controls.nombreContacto.touched && fm.controls.nombreContacto.invalid) { <p class="field-error">Obligatorio.</p> }</div>
                <div><label class="label" for="emailM">Correo corporativo</label><input id="emailM" type="email" class="input" formControlName="email" />
                  @if (fm.controls.email.touched && fm.controls.email.invalid) { <p class="field-error">Correo inválido.</p> }</div>
              </div>
              <div><label class="label" for="passM">Contraseña</label><input id="passM" type="password" class="input" formControlName="password" autocomplete="new-password" />
                @if (fm.controls.password.touched && fm.controls.password.invalid) { <p class="field-error">Mínimo 8 caracteres.</p> }</div>
              <button class="btn-primary w-full" [disabled]="cargando()">{{ cargando() ? 'Creando cuenta…' : 'Crear cuenta de empresa' }}</button>
            </form>
          }
        </div>
        <p class="mt-5 text-center text-sm text-gray-600">¿Ya tienes cuenta? <a routerLink="/login" class="font-medium text-emerald-700 hover:underline">Inicia sesión</a></p>
      </div>
    </main>`,
})
export class RegistroComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  areas = AREAS;
  sectores = SECTORES;
  tipo = signal<'estudiante' | 'empresa'>(this.route.snapshot.queryParamMap.get('tipo') === 'empresa' ? 'empresa' : 'estudiante');
  cargando = signal(false);
  error = signal('');
  intentoEst = signal(false);
  areasSel = signal<Set<string>>(new Set());
  habilidades = signal<Habilidad[]>([]);
  logo: File | null = null;
  logoPreview = signal<string | null>(null);

  fe = this.fb.nonNullable.group({
    nombres: ['', Validators.required], apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(8)]],
    fechaNacimiento: [''], carrera: [''],
  });
  fm = this.fb.nonNullable.group({
    razonSocial: ['', Validators.required], ruc: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    sector: ['', Validators.required], sitioWeb: [''], ciudad: [''], descripcion: [''], nombreContacto: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(8)]],
  });

  toggleArea(a: string) {
    this.areasSel.update(s => { const n = new Set(s); n.has(a) ? n.delete(a) : n.add(a); return n; });
  }
  agregarHab() { this.habilidades.update(l => [...l, { nombre: '', nivel: 50 }]); }
  quitarHab(i: number) { this.habilidades.update(l => l.filter((_, k) => k !== i)); }
  setHabNombre(i: number, v: string) { this.habilidades.update(l => l.map((h, k) => (k === i ? { ...h, nombre: v } : h))); }
  setHabNivel(i: number, v: string) { this.habilidades.update(l => l.map((h, k) => (k === i ? { ...h, nivel: Number(v) } : h))); }

  onLogo(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    if (f && f.size > 2 * 1024 * 1024) { this.error.set('El logo no puede superar los 2 MB.'); this.logo = null; this.logoPreview.set(null); return; }
    this.error.set('');
    this.logo = f;
    this.logoPreview.set(f ? URL.createObjectURL(f) : null);
  }

  registrarEstudiante() {
    this.intentoEst.set(true);
    if (this.fe.invalid || this.areasSel().size === 0) { this.fe.markAllAsTouched(); return; }
    this.cargando.set(true); this.error.set('');
    const v = this.fe.getRawValue();
    this.auth.registrarEstudiante({
      ...v, fechaNacimiento: v.fechaNacimiento || null, areasInteres: [...this.areasSel()],
      habilidades: this.habilidades().filter(h => h.nombre.trim()),
    }).subscribe({ next: r => this.router.navigateByUrl(this.auth.homeFor(r.rol)), error: e => this.fallo(e) });
  }

  registrarEmpresa() {
    if (this.fm.invalid) { this.fm.markAllAsTouched(); return; }
    this.cargando.set(true); this.error.set('');
    this.auth.registrarEmpresa(this.fm.getRawValue(), this.logo)
      .subscribe({ next: r => this.router.navigateByUrl(this.auth.homeFor(r.rol)), error: e => this.fallo(e) });
  }

  private fallo(e: unknown) { this.cargando.set(false); this.error.set(mensajeError(e, 'No se pudo crear la cuenta.')); }
}

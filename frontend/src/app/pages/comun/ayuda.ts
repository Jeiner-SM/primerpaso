import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { mensajeError } from '../../core/interceptors';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-ayuda',
  imports: [ReactiveFormsModule, IconComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Centro de ayuda" subtitulo="Respuestas rápidas y contacto con el equipo de PrimerPaso." />
    <div class="mt-6 grid gap-6 lg:grid-cols-5">
      <section class="lg:col-span-3" aria-labelledby="h-faq">
        <h2 id="h-faq" class="text-lg font-semibold text-gray-900">Preguntas frecuentes</h2>
        <div class="mt-4 space-y-3">
          @for (f of faq(); track f.p) {
            <details class="card group p-5"><summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900">{{ f.p }}
              <span class="text-emerald-700 transition group-open:rotate-90"><app-icon name="chevron" [size]="20" /></span></summary><p class="mt-3 text-gray-600">{{ f.r }}</p></details>
          }
        </div>
      </section>
      <section class="card h-fit p-6 lg:col-span-2" aria-labelledby="h-contacto">
        <h2 id="h-contacto" class="text-lg font-semibold text-gray-900">¿Necesitas más ayuda?</h2>
        <form class="mt-4 space-y-4" [formGroup]="form" (ngSubmit)="enviar()" novalidate>
          @if (ok()) { <p class="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">Mensaje enviado. Te responderemos pronto.</p> }
          @if (error()) { <p class="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{{ error() }}</p> }
          <div><label class="label" for="a-asunto">Asunto</label><input id="a-asunto" class="input" formControlName="asunto" /></div>
          <div><label class="label" for="a-msg">Mensaje</label><textarea id="a-msg" rows="5" class="input" formControlName="mensaje" maxlength="2000"></textarea></div>
          <button class="btn-primary w-full" [disabled]="form.invalid || enviando()">{{ enviando() ? 'Enviando…' : 'Enviar mensaje' }}</button>
        </form>
      </section>
    </div>`,
})
export class AyudaComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  enviando = signal(false); ok = signal(false); error = signal('');
  form = this.fb.nonNullable.group({ asunto: ['', Validators.required], mensaje: ['', Validators.required] });

  faq = () => {
    const base = [{ p: '¿Cómo funciona la evaluación a ciegas?', r: 'La empresa ve un código anónimo y tu entregable. Solo si tu solución es aprobada se revelan tu nombre y contacto.' }];
    if (this.auth.user()?.rol === 'ROLE_EMPRESA') return [...base,
      { p: '¿Cómo evalúo una solución?', r: 'Entra a Mis retos → Soluciones, descarga el entregable y califica con la rúbrica (calidad, creatividad y claridad). Puedes aprobar, preseleccionar o rechazar, siempre con feedback.' },
      { p: '¿Cómo emito un certificado o programo una entrevista?', r: 'Al aprobar una solución se habilitan ambas acciones. Los certificados tienen un código verificable públicamente.' },
      { p: '¿Qué es la verificación de empresa?', r: 'El equipo de PrimerPaso revisa los datos de tu empresa y muestra una insignia de confianza en tus retos.' }];
    if (this.auth.user()?.rol === 'ROLE_ADMIN') return [...base,
      { p: '¿Cómo configuro los logros?', r: 'En Logros y umbrales puedes crear logros, elegir su icono o imagen, su color y cuántos retos aprobados se necesitan para desbloquearlos.' },
      { p: '¿Dónde veo las acciones de los administradores?', r: 'En Auditoría se registran bloqueos, verificaciones y cambios en logros.' }];
    return [...base,
      { p: '¿Qué formato de entrega aceptan?', r: 'Un archivo PDF o ZIP de hasta 10 MB. Cada reto indica qué debe contener.' },
      { p: '¿Cómo gano insignias y logros?', r: 'Cada reto aprobado te da una insignia. Los logros de nivel se desbloquean al acumular aprobaciones (el umbral lo ves en tu Nuevo CV).' },
      { p: '¿Cómo comparto mi Nuevo CV?', r: 'En Mi Nuevo CV activa «perfil público» y copia tu enlace. Nunca se muestran tu correo ni tu fecha de nacimiento.' },
      { p: '¿Puedo enviar más de una solución al mismo reto?', r: 'No, solo una por reto. Revisa bien tu entrega antes de enviarla.' }];
  };

  enviar() {
    if (this.form.invalid) return;
    const u = this.auth.user();
    this.enviando.set(true); this.ok.set(false); this.error.set('');
    this.api.contacto({ nombre: u?.nombre ?? 'Usuario', email: u?.email ?? '', ...this.form.getRawValue() }).subscribe({
      next: () => { this.enviando.set(false); this.ok.set(true); this.form.reset(); },
      error: e => { this.enviando.set(false); this.error.set(mensajeError(e)); },
    });
  }
}

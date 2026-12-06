import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { mensajeError } from '../../core/interceptors';
import { ToastService } from '../../core/toast.service';
import { iniciales } from '../../shared/ui';
import { PageHeaderComponent } from '../../shared/widgets';

const coinciden = (c: AbstractControl): ValidationErrors | null => (c.get('nueva')?.value === c.get('confirmar')?.value ? null : { noCoinciden: true });

@Component({
  selector: 'app-cuenta',
  imports: [ReactiveFormsModule, PageHeaderComponent],
  template: `
    <app-page-header titulo="Mi cuenta" subtitulo="Datos de acceso y seguridad." />
    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <section class="card p-6 lg:col-span-1">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700 text-xl font-bold text-white" aria-hidden="true">{{ ini() }}</span>
        <h2 class="mt-4 text-lg font-semibold text-gray-900">{{ auth.user()?.nombre }}</h2>
        <p class="text-sm text-gray-600">{{ auth.user()?.email }}</p>
        <p class="mt-3"><span class="chip border-emerald-200 bg-emerald-50 text-emerald-800">{{ rol() }}</span></p>
        <button type="button" class="btn-outline mt-6 w-full" (click)="auth.logout()">Cerrar sesión</button>
      </section>

      <section class="card p-6 lg:col-span-2">
        <h2 class="text-lg font-semibold text-gray-900">Cambiar contraseña</h2>
        <form class="mt-4 max-w-md space-y-4" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          <div><label class="label" for="actual">Contraseña actual</label><input id="actual" type="password" class="input" formControlName="actual" autocomplete="current-password" /></div>
          <div><label class="label" for="nueva">Nueva contraseña</label><input id="nueva" type="password" class="input" formControlName="nueva" autocomplete="new-password" aria-describedby="ayuda-nueva" />
            <p id="ayuda-nueva" class="mt-1 text-xs text-gray-500">Mínimo 8 caracteres.</p>
            @if (form.controls.nueva.touched && form.controls.nueva.invalid) { <p class="field-error">La nueva contraseña debe tener al menos 8 caracteres.</p> }</div>
          <div><label class="label" for="confirmar">Confirmar nueva contraseña</label><input id="confirmar" type="password" class="input" formControlName="confirmar" autocomplete="new-password" />
            @if (form.touched && form.hasError('noCoinciden')) { <p class="field-error">Las contraseñas no coinciden.</p> }</div>
          @if (error()) { <p class="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{{ error() }}</p> }
          <button class="btn-primary" [disabled]="guardando()">{{ guardando() ? 'Guardando…' : 'Actualizar contraseña' }}</button>
        </form>
      </section>
    </div>`,
})
export class CuentaComponent {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);
  guardando = signal(false);
  error = signal('');
  ini = () => iniciales(this.auth.user()?.nombre ?? '');
  rol = () => ({ ROLE_ESTUDIANTE: 'Estudiante', ROLE_EMPRESA: 'Empresa', ROLE_ADMIN: 'Administrador' }[this.auth.user()?.rol ?? 'ROLE_ESTUDIANTE']);
  form = this.fb.nonNullable.group({ actual: ['', Validators.required], nueva: ['', [Validators.required, Validators.minLength(8)]], confirmar: ['', Validators.required] }, { validators: coinciden });

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true); this.error.set('');
    const { actual, nueva } = this.form.getRawValue();
    this.api.cambiarPassword(actual, nueva).subscribe({
      next: () => { this.guardando.set(false); this.form.reset(); this.toast.ok('Contraseña actualizada'); },
      error: e => { this.guardando.set(false); this.error.set(mensajeError(e)); },
    });
  }
}

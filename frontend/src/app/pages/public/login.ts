import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { mensajeError } from '../../core/interceptors';
import { A11yMenuComponent } from '../../shared/a11y-menu';
import { LogoComponent } from '../../shared/brand';
import { IconComponent } from '../../shared/icons';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, LogoComponent, IconComponent, A11yMenuComponent],
  template: `
    <div class="grid min-h-screen lg:grid-cols-2">
      <aside class="relative hidden flex-col justify-between overflow-hidden bg-emerald-950 p-12 text-white lg:flex">
        <a routerLink="/" aria-label="PrimerPaso, inicio"><app-logo [claro]="true" /></a>
        <div>
          <h2 class="text-4xl font-extrabold leading-tight">Demuestra lo que sabes hacer.</h2>
          <ul class="mt-8 space-y-4 text-emerald-100">
            <li class="flex gap-3"><app-icon name="shieldcheck" [size]="22" /> Evaluación a ciegas, sin sesgos</li>
            <li class="flex gap-3"><app-icon name="medal" [size]="22" /> Insignias y logros que se desbloquean</li>
            <li class="flex gap-3"><app-icon name="award" [size]="22" /> Certificados verificables</li>
            <li class="flex gap-3"><app-icon name="video" [size]="22" /> Entrevistas directas con empresas</li>
          </ul>
        </div>
        <p class="text-sm text-emerald-300">© 2026 PrimerPaso</p>
        <div class="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-emerald-800/40"></div>
      </aside>

      <main id="contenido" tabindex="-1" class="flex flex-col outline-none">
        <div class="flex items-center justify-between p-4"><a routerLink="/" class="lg:invisible" aria-label="PrimerPaso, inicio"><app-logo /></a><app-a11y-menu /></div>
        <div class="flex flex-1 items-center justify-center px-4 pb-12">
          <div class="w-full max-w-md">
            <h1 class="text-3xl font-bold text-gray-900">Inicia sesión</h1>
            <p class="mt-2 text-gray-600">Entra a tu panel para continuar.</p>

            @if (expirada) { <p class="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">Tu sesión expiró. Vuelve a iniciar sesión.</p> }
            @if (error()) { <p class="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{{ error() }}</p> }

            <form [formGroup]="form" (ngSubmit)="enviar()" class="mt-6 space-y-5" novalidate>
              <div>
                <label class="label" for="email">Correo</label>
                <input id="email" type="email" class="input" formControlName="email" autocomplete="email" placeholder="tucorreo@ejemplo.com" [attr.aria-invalid]="form.controls.email.touched && form.controls.email.invalid" />
                @if (form.controls.email.touched && form.controls.email.invalid) { <p class="field-error">Ingresa un correo válido.</p> }
              </div>
              <div>
                <label class="label" for="password">Contraseña</label>
                <div class="relative">
                  <input id="password" [type]="ver() ? 'text' : 'password'" class="input pr-20" formControlName="password" autocomplete="current-password" />
                  <button type="button" class="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-sm font-medium text-emerald-800 hover:bg-emerald-50" (click)="ver.set(!ver())" [attr.aria-pressed]="ver()">{{ ver() ? 'Ocultar' : 'Mostrar' }}</button>
                </div>
                @if (form.controls.password.touched && form.controls.password.invalid) { <p class="field-error">Ingresa tu contraseña.</p> }
              </div>
              <button class="btn-primary w-full py-3" [disabled]="cargando()">{{ cargando() ? 'Ingresando…' : 'Ingresar' }}</button>
            </form>
            <p class="mt-6 text-center text-sm text-gray-600">¿Aún no tienes cuenta? <a routerLink="/registro" class="font-semibold text-emerald-800 hover:underline">Regístrate gratis</a></p>
            <p class="mt-2 text-center text-sm"><a routerLink="/verificar" class="text-gray-600 hover:underline">Verificar un certificado</a></p>
          </div>
        </div>
      </main>
    </div>`,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  cargando = signal(false);
  error = signal('');
  ver = signal(false);
  expirada = this.route.snapshot.queryParamMap.has('expirada');

  enviar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.cargando.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: r => {
        const ret = this.route.snapshot.queryParamMap.get('returnUrl');
        const home = this.auth.homeFor(r.rol);
        const base = home.split('/')[1];
        this.router.navigateByUrl(ret && ret.startsWith('/' + base) ? ret : home);
      },
      error: e => { this.cargando.set(false); this.error.set(mensajeError(e, 'No se pudo iniciar sesión.')); },
    });
  }
}

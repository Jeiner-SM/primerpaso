import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SECTORES } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { PerfilEmpresa } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { LogoEmpresaComponent } from '../../shared/ui';
import { PageHeaderComponent } from '../../shared/widgets';

@Component({
  selector: 'app-perfil-empresa',
  imports: [ReactiveFormsModule, LogoEmpresaComponent, IconComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Perfil de la empresa" subtitulo="Esta información se muestra a los estudiantes en tus retos." />
    @if (perfil(); as p) {
      <section class="card mt-6 flex max-w-3xl flex-wrap items-center gap-5 p-6">
        <app-logo-empresa [nombre]="p.razonSocial" [url]="p.logoUrl" [tam]="80" />
        <div class="min-w-0 flex-1"><p class="flex items-center gap-1.5 text-lg font-semibold text-gray-900">{{ p.razonSocial }}
            @if (p.verificada) { <span class="text-emerald-600"><app-icon name="verified" [size]="19" /><span class="sr-only">Empresa verificada</span></span> }</p>
          <p class="text-sm text-gray-600">RUC {{ p.ruc }} · {{ p.email }}</p>
          <p class="mt-1 text-sm" [class]="p.verificada ? 'text-emerald-800' : 'text-amber-800'">{{ p.verificada ? 'Empresa verificada por PrimerPaso' : 'Verificación pendiente' }}</p></div>
        <label class="btn-outline cursor-pointer">Cambiar logo<input type="file" class="sr-only" accept=".png,.jpg,.jpeg,.webp" (change)="logo($event)" /></label>
      </section>

      <form class="card mt-6 max-w-3xl space-y-4 p-6" [formGroup]="form" (ngSubmit)="guardar()">
        <div><label class="label" for="rs">Razón social</label><input id="rs" class="input" formControlName="razonSocial" /></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="label" for="sec">Sector</label><select id="sec" class="input" formControlName="sector">@for (s of sectores; track s) { <option [value]="s">{{ s }}</option> }</select></div>
          <div><label class="label" for="ci">Ciudad</label><input id="ci" class="input" formControlName="ciudad" /></div>
        </div>
        <div><label class="label" for="web">Sitio web</label><input id="web" class="input" formControlName="sitioWeb" /></div>
        <div><label class="label" for="d">Descripción corporativa</label><textarea id="d" rows="4" class="input" formControlName="descripcion" maxlength="2000"></textarea></div>
        <div><label class="label" for="c">Nombre de contacto</label><input id="c" class="input" formControlName="nombreContacto" /></div>
        <button class="btn-primary" [disabled]="form.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar cambios' }}</button>
      </form>
    }`,
})
export class PerfilEmpresaComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  sectores = SECTORES;
  perfil = signal<PerfilEmpresa | null>(null);
  guardando = signal(false);
  form = this.fb.nonNullable.group({ razonSocial: ['', Validators.required], sector: ['', Validators.required], ciudad: [''], sitioWeb: [''], descripcion: [''], nombreContacto: ['', Validators.required] });

  ngOnInit() { this.api.perfilEmpresa().subscribe(p => this.aplicar(p)); }
  private aplicar(p: PerfilEmpresa) {
    this.perfil.set(p);
    this.form.reset({ razonSocial: p.razonSocial, sector: p.sector, ciudad: p.ciudad ?? '', sitioWeb: p.sitioWeb ?? '', descripcion: p.descripcion ?? '', nombreContacto: p.nombreContacto });
  }
  guardar() {
    this.guardando.set(true);
    this.api.actualizarPerfilEmpresa(this.form.getRawValue()).subscribe({
      next: p => { this.aplicar(p); this.guardando.set(false); this.toast.ok('Perfil actualizado'); },
      error: e => { this.guardando.set(false); this.toast.error(mensajeError(e)); },
    });
  }
  logo(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { this.toast.error('El logo no puede superar los 2 MB.'); return; }
    this.api.subirLogo(f).subscribe({ next: p => { this.perfil.set(p); this.toast.ok('Logo actualizado'); }, error: e => this.toast.error(mensajeError(e)) });
  }
}

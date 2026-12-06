import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { mensajeError } from '../../core/interceptors';
import { UsuarioAdmin } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icons';
import { PageHeaderComponent } from '../../shared/widgets';

const ROL: Record<string, string> = { ROLE_ESTUDIANTE: 'Estudiante', ROLE_EMPRESA: 'Empresa', ROLE_ADMIN: 'Administrador' };

@Component({
  selector: 'app-admin-usuarios',
  imports: [DatePipe, FormsModule, IconComponent, PageHeaderComponent],
  template: `
    <app-page-header titulo="Usuarios" [subtitulo]="filtrados().length + ' usuarios'">
      <button type="button" class="btn-outline" (click)="exportar()"><app-icon name="download" [size]="17" /> Exportar CSV</button>
    </app-page-header>
    <div class="mt-5 flex flex-wrap gap-3">
      <div class="min-w-64 flex-1"><label class="sr-only" for="b">Buscar</label><input id="b" class="input" type="search" placeholder="Buscar por nombre o correo…" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>
      <div><label class="sr-only" for="r">Rol</label><select id="r" class="input" [ngModel]="rol()" (ngModelChange)="rol.set($event)"><option value="">Todos los roles</option><option value="ROLE_ESTUDIANTE">Estudiantes</option><option value="ROLE_EMPRESA">Empresas</option><option value="ROLE_ADMIN">Administradores</option></select></div>
    </div>
    <div class="card mt-5 overflow-x-auto">
      <table class="w-full min-w-[820px] text-left text-sm"><caption class="sr-only">Usuarios de la plataforma</caption>
        <thead class="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500"><tr><th scope="col" class="p-4">Usuario</th><th scope="col" class="p-4">Rol</th><th scope="col" class="p-4">Registro</th><th scope="col" class="p-4">Último acceso</th><th scope="col" class="p-4">Estado</th><th scope="col" class="p-4 text-right">Acción</th></tr></thead>
        <tbody class="divide-y divide-gray-100">
          @for (u of filtrados(); track u.id) {
            <tr><td class="p-4"><p class="font-medium text-gray-900">{{ u.nombre }}</p><p class="text-xs text-gray-500">{{ u.email }}</p></td>
              <td class="p-4 text-gray-700">{{ rolTxt[u.rol] }}</td><td class="p-4 text-gray-700">{{ u.creadoEn | date: 'd MMM y' }}</td>
              <td class="p-4 text-gray-700">{{ u.ultimoAcceso ? (u.ultimoAcceso | date: 'd MMM y, HH:mm') : '—' }}</td>
              <td class="p-4"><span class="chip" [class]="u.bloqueado ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'">{{ u.bloqueado ? 'Bloqueado' : 'Activo' }}</span></td>
              <td class="p-4 text-right">@if (u.rol !== 'ROLE_ADMIN') { <button type="button" [class]="u.bloqueado ? 'btn-outline' : 'btn-danger'" (click)="alternar(u)">{{ u.bloqueado ? 'Desbloquear' : 'Bloquear' }}</button> }</td></tr>
          }
        </tbody></table></div>`,
})
export class AdminUsuariosComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  rolTxt = ROL;
  lista = signal<UsuarioAdmin[]>([]);
  q = signal(''); rol = signal('');
  filtrados = computed(() => { const t = this.q().trim().toLowerCase(); return this.lista().filter(u => (!this.rol() || u.rol === this.rol()) && (!t || u.nombre.toLowerCase().includes(t) || u.email.toLowerCase().includes(t))); });

  ngOnInit() { this.api.usuarios().subscribe(l => this.lista.set(l)); }

  alternar(u: UsuarioAdmin) {
    const bloquear = !u.bloqueado;
    if (bloquear && !confirm(`¿Bloquear a ${u.nombre}? Perderá el acceso de inmediato.`)) return;
    this.api.bloquear(u.id, bloquear).subscribe({
      next: n => { this.lista.update(l => l.map(x => (x.id === n.id ? n : x))); this.toast.ok(bloquear ? 'Usuario bloqueado' : 'Usuario desbloqueado'); },
      error: e => this.toast.error(mensajeError(e)),
    });
  }

  exportar() {
    const filas = [['Nombre', 'Correo', 'Rol', 'Registro', 'Estado'], ...this.filtrados().map(u => [u.nombre, u.email, ROL[u.rol], u.creadoEn.slice(0, 10), u.bloqueado ? 'Bloqueado' : 'Activo'])];
    const csv = filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'usuarios-primerpaso.csv'; a.click(); URL.revokeObjectURL(a.href);
  }
}

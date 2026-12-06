import { DatePipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { NotificacionesService } from '../core/notificaciones.service';
import { A11yMenuComponent } from '../shared/a11y-menu';
import { LogoComponent } from '../shared/brand';
import { IconComponent } from '../shared/icons';
import { iniciales } from '../shared/ui';

interface Item { ruta: string; texto: string; icono: string; exacto?: boolean; }
interface Grupo { titulo: string; items: Item[]; }

/** Layout privado: barra lateral agrupada por rol, campana de notificaciones, accesibilidad y menu de usuario. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, LogoComponent, A11yMenuComponent, DatePipe],
  template: `
    <div class="min-h-screen lg:flex">
      <aside id="menu-lateral" class="no-print fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col overflow-y-auto border-r border-gray-200 bg-white p-5 transition duration-200 lg:static lg:translate-x-0"
             [class.-translate-x-full]="!abierto()" aria-label="Menú principal">
        <a [routerLink]="home()" class="px-1" aria-label="PrimerPaso, ir al panel"><app-logo [tam]="32" /></a>
        <span class="mt-4 inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{{ rolTexto() }}</span>

        <nav class="mt-5 flex-1 space-y-6" aria-label="Secciones">
          @for (g of grupos(); track g.titulo) {
            <div>
              <p class="px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">{{ g.titulo }}</p>
              <ul class="mt-2 space-y-0.5">
                @for (i of g.items; track i.ruta) {
                  <li>
                    <a [routerLink]="i.ruta" routerLinkActive="bg-emerald-50 text-emerald-800 font-semibold" [routerLinkActiveOptions]="{ exact: !!i.exacto }" ariaCurrentWhenActive="page"
                       class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50" (click)="abierto.set(false)">
                      <app-icon [name]="i.icono" [size]="19" />{{ i.texto }}
                    </a>
                  </li>
                }
              </ul>
            </div>
          }
        </nav>
        <button type="button" class="btn-outline mt-6 w-full" (click)="auth.logout()"><app-icon name="logout" [size]="18" /> Cerrar sesión</button>
      </aside>
      @if (abierto()) { <div class="no-print fixed inset-0 z-30 bg-black/40 lg:hidden" (click)="abierto.set(false)" aria-hidden="true"></div> }

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="no-print sticky top-0 z-20 flex items-center gap-2 border-b border-gray-200 bg-white/95 px-4 py-2.5 backdrop-blur sm:px-8">
          <button type="button" class="btn-ghost px-2.5 lg:hidden" (click)="abierto.set(!abierto())" [attr.aria-expanded]="abierto()" aria-controls="menu-lateral" aria-label="Abrir o cerrar el menú">
            <app-icon name="menu" [size]="22" />
          </button>
          <div class="ml-auto flex items-center gap-1 sm:gap-2">
            <app-a11y-menu />

            <div class="relative">
              <button type="button" class="btn-ghost relative px-2.5" (click)="alternarCampana()" [attr.aria-expanded]="campana()" aria-controls="panel-notif"
                      [attr.aria-label]="'Notificaciones' + (notif.noLeidas() ? ', ' + notif.noLeidas() + ' sin leer' : '')">
                <app-icon name="bell" [size]="21" />
                @if (notif.noLeidas() > 0) { <span class="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">{{ notif.noLeidas() > 9 ? '9+' : notif.noLeidas() }}</span> }
              </button>
              @if (campana()) {
                <div id="panel-notif" class="absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-gray-200 bg-white shadow-xl">
                  <div class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <p class="font-semibold text-gray-900">Notificaciones</p>
                    <button type="button" class="text-sm font-medium text-emerald-700 hover:underline" (click)="leerTodas()">Marcar como leídas</button>
                  </div>
                  <ul class="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                    @for (n of notif.ultimas(); track n.id) {
                      <li>
                        <a [routerLink]="n.enlace || notificacionesRuta()" class="flex gap-3 px-4 py-3 hover:bg-gray-50" (click)="abrirNotif(n.id)">
                          <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" [class]="n.leida ? 'bg-gray-200' : 'bg-emerald-600'"></span>
                          <span class="min-w-0"><span class="block text-sm font-semibold text-gray-900">{{ n.titulo }}</span>
                            <span class="block text-xs text-gray-600">{{ n.mensaje }}</span>
                            <span class="block text-xs text-gray-500">{{ n.creadaEn | date: "d MMM, HH:mm" }}</span></span>
                        </a>
                      </li>
                    } @empty { <li class="px-4 py-8 text-center text-sm text-gray-500">No tienes notificaciones.</li> }
                  </ul>
                  <a [routerLink]="notificacionesRuta()" class="block border-t border-gray-100 px-4 py-3 text-center text-sm font-medium text-emerald-700 hover:bg-gray-50" (click)="campana.set(false)">Ver todas</a>
                </div>
              }
            </div>

            <a [routerLink]="cuentaRuta()" class="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-gray-50" aria-label="Mi cuenta">
              <span class="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">{{ ini() }}</span>
              <span class="hidden text-left leading-tight md:block"><span class="block max-w-40 truncate text-sm font-semibold text-gray-900">{{ auth.user()?.nombre }}</span>
                <span class="block max-w-40 truncate text-xs text-gray-500">{{ auth.user()?.email }}</span></span>
            </a>
          </div>
        </header>

        <main id="contenido" tabindex="-1" class="mx-auto w-full max-w-7xl flex-1 p-4 outline-none sm:p-8"><router-outlet /></main>
        <footer class="no-print border-t border-gray-200 px-4 py-4 text-center text-xs text-gray-500 sm:px-8">PrimerPaso · Plataforma de validación de talento · <a [routerLink]="ayudaRuta()" class="font-medium text-emerald-700 hover:underline">Centro de ayuda</a></footer>
      </div>
    </div>`,
})
export class ShellComponent implements OnInit {
  auth = inject(AuthService);
  notif = inject(NotificacionesService);
  private api = inject(ApiService);
  private router = inject(Router);
  private el = inject(ElementRef<HTMLElement>);
  private destroy = inject(DestroyRef);

  abierto = signal(false);
  campana = signal(false);
  home = computed(() => this.auth.homeFor());
  ini = computed(() => iniciales(this.auth.user()?.nombre ?? ''));
  rolTexto = computed(() => ({ ROLE_ESTUDIANTE: 'Estudiante', ROLE_EMPRESA: 'Empresa', ROLE_ADMIN: 'Administrador' }[this.auth.user()?.rol ?? 'ROLE_ESTUDIANTE']));
  private base = computed(() => '/' + this.auth.homeFor().split('/')[1]);
  notificacionesRuta = computed(() => this.base() + '/notificaciones');
  cuentaRuta = computed(() => this.base() + '/cuenta');
  ayudaRuta = computed(() => this.base() + '/ayuda');

  grupos = computed<Grupo[]>(() => {
    const cuenta: Grupo = { titulo: 'Cuenta', items: [
      { ruta: this.notificacionesRuta(), texto: 'Notificaciones', icono: 'bell' },
      { ruta: this.cuentaRuta(), texto: 'Mi cuenta', icono: 'settings' },
      { ruta: this.ayudaRuta(), texto: 'Centro de ayuda', icono: 'help' }] };
    switch (this.auth.user()?.rol) {
      case 'ROLE_EMPRESA': return [
        { titulo: 'Gestión', items: [
          { ruta: '/empresa/dashboard', texto: 'Panel', icono: 'home' },
          { ruta: '/empresa/retos', texto: 'Mis retos', icono: 'briefcase', exacto: true },
          { ruta: '/empresa/retos/nuevo', texto: 'Crear reto', icono: 'plus' }] },
        { titulo: 'Talento', items: [
          { ruta: '/empresa/candidatos', texto: 'Candidatos', icono: 'users' },
          { ruta: '/empresa/entrevistas', texto: 'Entrevistas', icono: 'calendar' },
          { ruta: '/empresa/certificados', texto: 'Certificados', icono: 'award' }] },
        { titulo: 'Mi empresa', items: [{ ruta: '/empresa/perfil', texto: 'Perfil de la empresa', icono: 'building' }] }, cuenta];
      case 'ROLE_ADMIN': return [
        { titulo: 'General', items: [{ ruta: '/admin/dashboard', texto: 'Panel', icono: 'home' }] },
        { titulo: 'Gestión', items: [
          { ruta: '/admin/usuarios', texto: 'Usuarios', icono: 'users' },
          { ruta: '/admin/empresas', texto: 'Empresas', icono: 'building' },
          { ruta: '/admin/retos', texto: 'Retos', icono: 'briefcase' }] },
        { titulo: 'Reconocimientos', items: [
          { ruta: '/admin/logros', texto: 'Logros y umbrales', icono: 'trophy' },
          { ruta: '/admin/insignias', texto: 'Insignias otorgadas', icono: 'medal' },
          { ruta: '/admin/certificados', texto: 'Certificados', icono: 'award' }] },
        { titulo: 'Soporte', items: [
          { ruta: '/admin/mensajes', texto: 'Mensajes', icono: 'mail' },
          { ruta: '/admin/auditoria', texto: 'Auditoría', icono: 'history' }] }, cuenta];
      default: return [
        { titulo: 'Explorar', items: [
          { ruta: '/estudiante/dashboard', texto: 'Inicio', icono: 'home' },
          { ruta: '/estudiante/retos', texto: 'Explorar retos', icono: 'search', exacto: false },
          { ruta: '/estudiante/guardados', texto: 'Guardados', icono: 'bookmark' }] },
        { titulo: 'Mi progreso', items: [
          { ruta: '/estudiante/postulaciones', texto: 'Mis soluciones', icono: 'send' },
          { ruta: '/estudiante/entrevistas', texto: 'Entrevistas', icono: 'calendar' },
          { ruta: '/estudiante/certificados', texto: 'Certificados', icono: 'award' },
          { ruta: '/estudiante/perfil', texto: 'Mi Nuevo CV', icono: 'user' }] }, cuenta];
    }
  });

  ngOnInit() {
    this.notif.refrescar();
    const id = setInterval(() => this.notif.refrescar(), 60000);
    this.destroy.onDestroy(() => clearInterval(id));
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.abierto.set(false); this.campana.set(false); this.notif.refrescar();
      this.el.nativeElement.querySelector('#contenido')?.focus({ preventScroll: true });
    });
  }

  alternarCampana() {
    this.campana.update(v => !v);
    if (this.campana()) this.notif.cargarUltimas();
  }
  abrirNotif(id: number) { this.api.marcarLeida(id).subscribe({ next: () => this.notif.refrescar() }); this.campana.set(false); }
  leerTodas() { this.api.leerTodas().subscribe(() => { this.notif.refrescar(); this.notif.cargarUltimas(); }); }

  @HostListener('document:keydown.escape') escape() { this.campana.set(false); this.abierto.set(false); }
  @HostListener('document:click', ['$event']) fuera(e: Event) {
    const t = e.target as HTMLElement;
    if (this.campana() && !t.closest('#panel-notif') && !t.closest('[aria-controls="panel-notif"]')) this.campana.set(false);
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AREAS } from '../../core/config';
import { mensajeError } from '../../core/interceptors';
import { EmpresaPublica, Logro, PublicStats, Reto } from '../../core/models';
import { A11yMenuComponent } from '../../shared/a11y-menu';
import { HeroIlustracionComponent, LogoComponent } from '../../shared/brand';
import { IconComponent, MedallaComponent } from '../../shared/icons';
import { RetoCardComponent } from '../../shared/reto-card';
import { LogoEmpresaComponent } from '../../shared/ui';

/** Landing publica: solo se muestra a visitantes sin sesion (ver publicGuard). */
@Component({
  selector: 'app-landing',
  imports: [RouterLink, ReactiveFormsModule, FormsModule, RetoCardComponent, LogoEmpresaComponent, LogoComponent, HeroIlustracionComponent, IconComponent, MedallaComponent, A11yMenuComponent],
  template: `
    <header class="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
        <a routerLink="/" aria-label="PrimerPaso, inicio"><app-logo [tam]="30" /></a>
        <nav class="hidden items-center gap-1 lg:flex" aria-label="Secciones de la página">
          @for (l of enlaces; track l.id) { <a [routerLink]="[]" [fragment]="l.id" class="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-800">{{ l.texto }}</a> }
        </nav>
        <div class="flex items-center gap-1 sm:gap-2">
          <app-a11y-menu />
          <a routerLink="/login" class="btn-ghost hidden whitespace-nowrap sm:inline-flex">Iniciar sesión</a>
          <a routerLink="/registro" class="btn-primary px-3 sm:px-4">Crear cuenta</a>
          <button type="button" class="btn-ghost px-2 lg:hidden" (click)="menu.set(!menu())" [attr.aria-expanded]="menu()" aria-controls="menu-movil" aria-label="Abrir o cerrar el menú"><app-icon name="menu" [size]="22" /></button>
        </div>
      </div>
      @if (menu()) {
        <nav id="menu-movil" class="border-t border-gray-100 bg-white px-4 py-3 lg:hidden" aria-label="Menú móvil">
          @for (l of enlaces; track l.id) { <a [routerLink]="[]" [fragment]="l.id" class="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50" (click)="menu.set(false)">{{ l.texto }}</a> }
          <a routerLink="/login" class="block rounded-lg px-3 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50">Iniciar sesión</a>
        </nav>
      }
    </header>

    <main id="contenido" tabindex="-1" class="outline-none">
      <!-- HERO -->
      <section class="relative overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-white">
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <p class="chip border-emerald-200 bg-white px-3 py-1 text-emerald-800"><app-icon name="shieldcheck" [size]="14" />&nbsp;Cero CVs · 100% talento</p>
            <h1 class="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">Tu primer paso profesional no necesita <span class="text-emerald-700">experiencia previa</span></h1>
            <p class="mt-5 max-w-xl text-lg text-gray-600">Resuelve retos reales de empresas, recibe una evaluación a ciegas y obtén certificados, insignias y entrevistas. Demuestra lo que sabes hacer, no lo que dice tu papel.</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/registro" class="btn-primary px-6 py-3 text-base">Soy estudiante: empezar gratis</a>
              <a routerLink="/registro" [queryParams]="{ tipo: 'empresa' }" class="btn-outline px-6 py-3 text-base">Soy empresa: publicar un reto</a>
            </div>
            <ul class="mt-8 grid gap-2 text-sm text-gray-700 sm:grid-cols-3">
              <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="check" [size]="18" /></span>Sin currículum</li>
              <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="check" [size]="18" /></span>Evaluación anónima</li>
              <li class="flex items-center gap-2"><span class="text-emerald-600"><app-icon name="check" [size]="18" /></span>Certificados verificables</li>
            </ul>
          </div>
          <div class="mx-auto w-full max-w-xl"><app-hero-ilustracion /></div>
        </div>
      </section>

      @if (stats(); as s) {
        <section class="border-y border-gray-200 bg-white" aria-label="Cifras de la plataforma">
          <dl class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 lg:grid-cols-5">
            @for (c of cifras(s); track c.t) { <div><dd class="text-3xl font-extrabold text-emerald-700">{{ c.v }}</dd><dt class="mt-1 text-sm text-gray-600">{{ c.t }}</dt></div> }
          </dl>
        </section>
      }

      <!-- COMO FUNCIONA -->
      <section id="como-funciona" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div class="mx-auto max-w-2xl text-center"><h2 class="text-3xl font-bold text-gray-900">Cómo funciona</h2><p class="mt-3 text-gray-600">Cuatro pasos para convertir tus habilidades en experiencia verificable.</p></div>
        <ol class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (p of pasos; track p.n) {
            <li class="card relative p-6">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white"><app-icon [name]="p.icono" [size]="22" /></span>
              <span class="absolute right-5 top-5 text-4xl font-extrabold text-gray-100" aria-hidden="true">{{ p.n }}</span>
              <h3 class="mt-5 text-lg font-semibold text-gray-900">{{ p.titulo }}</h3>
              <p class="mt-2 text-sm text-gray-600">{{ p.texto }}</p>
            </li>
          }
        </ol>
      </section>

      <!-- ESTUDIANTES / EMPRESAS -->
      <section id="para-quien" class="scroll-mt-20 bg-gray-50 py-20">
        <div class="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <article class="card p-8">
            <p class="text-sm font-semibold uppercase tracking-wider text-emerald-700">Para estudiantes y egresados</p>
            <h2 class="mt-2 text-2xl font-bold text-gray-900">Construye un portafolio que habla por ti</h2>
            <ul class="mt-6 space-y-3 text-gray-700">
              @for (b of paraEstudiantes; track b) { <li class="flex gap-3"><span class="mt-0.5 text-emerald-600"><app-icon name="check" [size]="19" /></span>{{ b }}</li> }
            </ul>
            <a routerLink="/registro" class="btn-primary mt-8">Crear mi perfil sin CV</a>
          </article>
          <article class="card border-emerald-200 bg-emerald-950 p-8 text-white">
            <p class="text-sm font-semibold uppercase tracking-wider text-emerald-300">Para empresas</p>
            <h2 class="mt-2 text-2xl font-bold">Descubre talento por lo que hace, no por su historial</h2>
            <ul class="mt-6 space-y-3 text-emerald-50">
              @for (b of paraEmpresas; track b) { <li class="flex gap-3"><span class="mt-0.5 text-emerald-300"><app-icon name="check" [size]="19" /></span>{{ b }}</li> }
            </ul>
            <a routerLink="/registro" [queryParams]="{ tipo: 'empresa' }" class="btn mt-8 bg-white text-emerald-900 hover:bg-emerald-50">Publicar mi primer reto</a>
          </article>
        </div>
      </section>

      <!-- FUNCIONALIDADES -->
      <section id="funciones" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div class="mx-auto max-w-2xl text-center"><h2 class="text-3xl font-bold text-gray-900">Todo lo que necesitas en un solo lugar</h2></div>
        <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (f of funciones; track f.titulo) {
            <div class="card p-6"><span class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><app-icon [name]="f.icono" [size]="22" /></span>
              <h3 class="mt-4 font-semibold text-gray-900">{{ f.titulo }}</h3><p class="mt-2 text-sm text-gray-600">{{ f.texto }}</p></div>
          }
        </div>
      </section>

      <!-- LOGROS -->
      <section id="logros" class="scroll-mt-20 bg-emerald-950 py-20 text-white">
        <div class="mx-auto max-w-7xl px-4 sm:px-6">
          <div class="mx-auto max-w-2xl text-center"><h2 class="text-3xl font-bold">Insignias y logros que se desbloquean</h2>
            <p class="mt-3 text-emerald-100">Cada reto aprobado te da una insignia validada por la empresa. Y al acumular aprobaciones, desbloqueas logros de nivel.</p></div>
          <ul class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (l of logrosMostrar(); track l.nombre) {
              <li class="flex items-center gap-4 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
                <app-medalla [icono]="l.iconoKey" [color]="l.color" [imagen]="l.imagenUrl" [tam]="60" [etiqueta]="'Logro ' + l.nombre" />
                <div><p class="font-semibold">{{ l.nombre }}</p><p class="text-sm text-emerald-100">{{ l.descripcion }}</p>
                  <p class="mt-1 text-xs text-emerald-200">Se desbloquea con {{ l.umbral }} {{ l.umbral === 1 ? 'reto aprobado' : 'retos aprobados' }}{{ l.categoria ? ' de ' + l.categoria : '' }}</p></div>
              </li>
            }
          </ul>
        </div>
      </section>

      <!-- RETOS -->
      <section id="retos" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div class="mx-auto max-w-2xl text-center"><h2 class="text-3xl font-bold text-gray-900">Retos abiertos ahora</h2><p class="mt-3 text-gray-600">Algunos ejemplos de lo que puedes resolver. Crea tu cuenta para participar.</p></div>
        <div class="mt-6 flex flex-wrap justify-center gap-2">@for (a of areas; track a) { <span class="chip px-3 py-1 text-sm">{{ a }}</span> }</div>
        @if (retos().length) {
          <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">@for (r of retos(); track r.id) { <app-reto-card [reto]="r" link="/registro" accion="Quiero participar" /> }</div>
        }
      </section>

      @if (empresas().length) {
        <section id="empresas" class="scroll-mt-20 border-y border-gray-200 bg-white py-16">
          <div class="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 class="text-center text-2xl font-bold text-gray-900">Empresas que ya participan</h2>
            <ul class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              @for (e of empresas(); track e.nombre) {
                <li class="card flex items-center gap-3 p-4"><app-logo-empresa [nombre]="e.nombre" [url]="e.logoUrl" [tam]="42" />
                  <div class="min-w-0"><p class="flex items-center gap-1 truncate text-sm font-semibold text-gray-900"><span class="truncate">{{ e.nombre }}</span>@if (e.verificada) { <span class="text-emerald-600"><app-icon name="verified" [size]="15" /><span class="sr-only">verificada</span></span> }</p>
                    <p class="truncate text-xs text-gray-500">{{ e.sector }}</p></div></li>
              }
            </ul>
          </div>
        </section>
      }

      <!-- VERIFICAR -->
      <section id="verificar" class="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 text-center sm:px-6">
        <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><app-icon name="award" [size]="24" /></span>
        <h2 class="mt-4 text-3xl font-bold text-gray-900">¿Recibiste un certificado de PrimerPaso?</h2>
        <p class="mt-3 text-gray-600">Cualquier persona puede comprobar que es auténtico con su código.</p>
        <form class="mx-auto mt-6 flex max-w-lg gap-2" (submit)="$event.preventDefault(); verificar()">
          <label for="codigo" class="sr-only">Código del certificado</label>
          <input id="codigo" class="input uppercase" name="codigo" [(ngModel)]="codigo" placeholder="PP-XXXX-XXXX" autocomplete="off" />
          <button class="btn-primary shrink-0" [disabled]="!codigo.trim()">Verificar</button>
        </form>
      </section>

      <!-- FAQ -->
      <section id="preguntas" class="scroll-mt-20 bg-gray-50 py-20">
        <div class="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 class="text-center text-3xl font-bold text-gray-900">Preguntas frecuentes</h2>
          <div class="mt-10 space-y-3">
            @for (f of faq; track f.p) {
              <details class="card group p-5">
                <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900">{{ f.p }}
                  <span class="text-emerald-700 transition group-open:rotate-90"><app-icon name="chevron" [size]="20" /></span></summary>
                <p class="mt-3 text-gray-600">{{ f.r }}</p>
              </details>
            }
          </div>
        </div>
      </section>

      <!-- CONTACTO -->
      <section id="contacto" class="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div><h2 class="text-3xl font-bold text-gray-900">Hablemos</h2>
          <p class="mt-3 max-w-md text-gray-600">¿Eres una empresa, una universidad o un estudiante con dudas? Escríbenos y el equipo te responderá a la brevedad.</p>
          <ul class="mt-6 space-y-3 text-gray-700"><li class="flex items-center gap-3"><app-icon name="mail" /> hola&#64;primerpaso.pe</li><li class="flex items-center gap-3"><app-icon name="pin" /> Lima, Perú</li></ul></div>
        <form class="card space-y-4 p-6" [formGroup]="contacto" (ngSubmit)="enviarContacto()" novalidate>
          @if (enviado()) { <p class="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">¡Mensaje enviado! Te responderemos pronto.</p> }
          @if (errorContacto()) { <p class="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{{ errorContacto() }}</p> }
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="c-nombre">Nombre</label><input id="c-nombre" class="input" formControlName="nombre" autocomplete="name" />
              @if (contacto.controls.nombre.touched && contacto.controls.nombre.invalid) { <p class="field-error">Ingresa tu nombre.</p> }</div>
            <div><label class="label" for="c-email">Correo</label><input id="c-email" type="email" class="input" formControlName="email" autocomplete="email" />
              @if (contacto.controls.email.touched && contacto.controls.email.invalid) { <p class="field-error">Ingresa un correo válido.</p> }</div>
          </div>
          <div><label class="label" for="c-asunto">Asunto</label><input id="c-asunto" class="input" formControlName="asunto" />
            @if (contacto.controls.asunto.touched && contacto.controls.asunto.invalid) { <p class="field-error">Indica el asunto.</p> }</div>
          <div><label class="label" for="c-msg">Mensaje</label><textarea id="c-msg" rows="4" class="input" formControlName="mensaje" maxlength="2000"></textarea>
            @if (contacto.controls.mensaje.touched && contacto.controls.mensaje.invalid) { <p class="field-error">Escribe tu mensaje.</p> }</div>
          <button class="btn-primary w-full" [disabled]="enviando()">{{ enviando() ? 'Enviando…' : 'Enviar mensaje' }}</button>
        </form>
      </section>

      <section class="bg-emerald-700 py-14 text-center text-white">
        <div class="mx-auto max-w-3xl px-4"><h2 class="text-3xl font-bold">Da hoy tu primer paso</h2><p class="mt-3 text-emerald-100">Crea tu cuenta gratis y resuelve tu primer reto esta semana.</p>
          <a routerLink="/registro" class="btn mt-6 bg-white px-6 py-3 text-base text-emerald-900 hover:bg-emerald-50">Crear mi cuenta</a></div>
      </section>
    </main>

    <footer class="bg-gray-950 text-gray-300">
      <div class="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div class="md:col-span-2"><app-logo [claro]="true" /><p class="mt-4 max-w-sm text-sm text-gray-400">Plataforma de validación de talento que reemplaza el currículum por retos reales, evaluación a ciegas, insignias y certificados verificables.</p></div>
        <nav aria-label="Plataforma"><p class="font-semibold text-white">Plataforma</p><ul class="mt-4 space-y-2 text-sm">
          <li><a [routerLink]="[]" fragment="como-funciona" class="hover:text-white">Cómo funciona</a></li><li><a [routerLink]="[]" fragment="retos" class="hover:text-white">Retos</a></li>
          <li><a [routerLink]="[]" fragment="logros" class="hover:text-white">Logros</a></li><li><a routerLink="/verificar" class="hover:text-white">Verificar certificado</a></li></ul></nav>
        <nav aria-label="Cuenta"><p class="font-semibold text-white">Cuenta</p><ul class="mt-4 space-y-2 text-sm">
          <li><a routerLink="/login" class="hover:text-white">Iniciar sesión</a></li><li><a routerLink="/registro" class="hover:text-white">Crear cuenta</a></li>
          <li><a [routerLink]="[]" fragment="preguntas" class="hover:text-white">Preguntas frecuentes</a></li><li><a [routerLink]="[]" fragment="contacto" class="hover:text-white">Contacto</a></li></ul></nav>
      </div>
      <div class="border-t border-white/10 py-5 text-center text-xs text-gray-500">© 2026 PrimerPaso · Proyecto académico UTP · Todos los derechos reservados</div>
    </footer>`,
})
export class LandingComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  menu = signal(false);
  stats = signal<PublicStats | null>(null);
  retos = signal<Reto[]>([]);
  empresas = signal<EmpresaPublica[]>([]);
  logros = signal<Logro[]>([]);
  areas = AREAS;
  codigo = '';
  enviando = signal(false); enviado = signal(false); errorContacto = signal('');
  contacto = this.fb.nonNullable.group({ nombre: ['', Validators.required], email: ['', [Validators.required, Validators.email]], asunto: ['', Validators.required], mensaje: ['', Validators.required] });

  enlaces = [{ id: 'como-funciona', texto: 'Cómo funciona' }, { id: 'para-quien', texto: 'Para quién' }, { id: 'funciones', texto: 'Funciones' }, { id: 'logros', texto: 'Logros' }, { id: 'retos', texto: 'Retos' }, { id: 'preguntas', texto: 'Preguntas' }, { id: 'contacto', texto: 'Contacto' }];
  pasos = [
    { n: 1, icono: 'user', titulo: 'Crea tu perfil sin CV', texto: 'Solo cuéntanos tus áreas de interés y habilidades. No pedimos experiencia laboral.' },
    { n: 2, icono: 'briefcase', titulo: 'Resuelve un reto real', texto: 'Elige un micro-reto de una empresa y entrega tu solución en PDF o ZIP antes del cierre.' },
    { n: 3, icono: 'shieldcheck', titulo: 'Evaluación a ciegas', texto: 'La empresa califica tu trabajo sin ver tu nombre, edad ni universidad, con una rúbrica clara.' },
    { n: 4, icono: 'award', titulo: 'Gana reconocimiento', texto: 'Recibe insignias, logros, certificados verificables y la opción de una entrevista directa.' },
  ];
  paraEstudiantes = ['Retos reales de empresas verificadas, de todas las áreas', 'Feedback y puntaje de la empresa en cada solución', 'Insignias, logros y certificados que puedes compartir', 'Un Nuevo CV público con tus habilidades y tu progreso', 'Entrevistas directas cuando destacas, sin filtros de CV'];
  paraEmpresas = ['Publica micro-retos con tu propio caso y criterios de evaluación', 'Evalúa con rúbrica y sin sesgos: solo ves el entregable', 'Emite certificados verificables a los mejores candidatos', 'Programa entrevistas con candidatos aprobados', 'Banco de talento con los perfiles que ya demostraron su capacidad'];
  funciones = [
    { icono: 'shieldcheck', titulo: 'Evaluación a ciegas', texto: 'Tu identidad permanece oculta hasta que el trabajo es calificado. Se evalúa lo que haces.' },
    { icono: 'medal', titulo: 'Insignias y logros', texto: 'Cada reto aprobado suma una insignia; los logros de nivel se desbloquean con tu progreso.' },
    { icono: 'award', titulo: 'Certificados verificables', texto: 'Las empresas certifican tu solución con un código que cualquiera puede comprobar.' },
    { icono: 'video', titulo: 'Entrevistas Fast-Track', texto: 'Si destacas, la empresa te propone una entrevista directa, sin pasar por el filtro de CV.' },
    { icono: 'link', titulo: 'Nuevo CV público', texto: 'Comparte un enlace con tus habilidades, insignias y certificados cuando tú decidas.' },
    { icono: 'bell', titulo: 'Notificaciones y avisos', texto: 'Entérate de evaluaciones, invitaciones a entrevistas y certificados desde la campana de tu panel.' },
  ];
  faq = [
    { p: '¿Necesito experiencia previa para participar?', r: 'No. PrimerPaso está pensado para estudiantes y egresados sin experiencia formal. Solo necesitas tus ganas de resolver el reto.' },
    { p: '¿Cómo funciona la evaluación a ciegas?', r: 'La empresa recibe tu entregable con un código anónimo (por ejemplo CAND-7F3A21). No ve tu nombre, edad ni universidad. Solo si tu solución es aprobada se revelan tu nombre y contacto para poder certificarte o entrevistarte.' },
    { p: '¿Tiene costo?', r: 'Para estudiantes es gratis. Las empresas pueden publicar retos y evaluar soluciones desde su panel.' },
    { p: '¿Qué formato de entrega aceptan?', r: 'Un archivo PDF o ZIP de hasta 10 MB. Cada reto indica además qué debe contener tu entrega.' },
    { p: '¿Puedo compartir mis logros con otras personas?', r: 'Sí. Activa tu perfil público y obtendrás un enlace a tu Nuevo CV. Cada certificado se puede verificar con su código.' },
    { p: '¿Mis datos están protegidos?', r: 'Sí. Tu información personal no se muestra a las empresas durante la evaluación y tú decides si tu perfil es público.' },
  ];

  logrosMostrar = () => (this.logros().length ? this.logros() : [
    { nombre: 'Primer Paso', descripcion: 'Aprobaste tu primer reto.', iconoKey: 'flag', color: '#047857', imagenUrl: null, umbral: 1, categoria: null },
    { nombre: 'En marcha', descripcion: 'Aprobaste 3 retos.', iconoKey: 'rocket', color: '#0369a1', imagenUrl: null, umbral: 3, categoria: null },
    { nombre: 'Referente', descripcion: 'Aprobaste 5 retos.', iconoKey: 'trophy', color: '#b45309', imagenUrl: null, umbral: 5, categoria: null },
  ]);
  cifras = (s: PublicStats) => [{ t: 'Empresas', v: s.empresas }, { t: 'Estudiantes', v: s.estudiantes }, { t: 'Retos activos', v: s.retosActivos }, { t: 'Insignias otorgadas', v: s.insignias }, { t: 'Certificados emitidos', v: s.certificados }];

  ngOnInit() {
    // La landing debe verse aunque el backend no responda: los errores se ignoran
    this.api.statsPublicas().subscribe({ next: s => this.stats.set(s), error: () => {} });
    this.api.retosPublicos().subscribe({ next: r => this.retos.set(r), error: () => {} });
    this.api.empresasPublicas().subscribe({ next: e => this.empresas.set(e), error: () => {} });
    this.api.logrosPublicos().subscribe({ next: l => this.logros.set(l), error: () => {} });
  }

  verificar() { if (this.codigo.trim()) this.router.navigate(['/verificar', this.codigo.trim().toUpperCase()]); }

  enviarContacto() {
    if (this.contacto.invalid) { this.contacto.markAllAsTouched(); return; }
    this.enviando.set(true); this.errorContacto.set(''); this.enviado.set(false);
    this.api.contacto(this.contacto.getRawValue()).subscribe({
      next: () => { this.enviando.set(false); this.enviado.set(true); this.contacto.reset(); },
      error: e => { this.enviando.set(false); this.errorContacto.set(mensajeError(e)); },
    });
  }
}

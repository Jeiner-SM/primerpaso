import { Component, input } from '@angular/core';

/** Logo de PrimerPaso: tres peldaños ascendentes (el "primer paso") + nombre. */
@Component({
  selector: 'app-logo',
  template: `
    <span class="inline-flex items-center gap-2.5">
      <svg [attr.width]="tam()" [attr.height]="tam()" viewBox="0 0 40 40" role="img" aria-label="PrimerPaso">
        <rect x="2" y="24" width="10" height="14" rx="2.5" fill="#6ee7b7"/>
        <rect x="15" y="15" width="10" height="23" rx="2.5" fill="#10b981"/>
        <rect x="28" y="4" width="10" height="34" rx="2.5" fill="#047857"/>
        <circle cx="33" cy="1.5" r="0" fill="#fbbf24"/>
      </svg>
      @if (texto()) {
        <span class="text-xl font-bold tracking-tight" [class]="claro() ? 'text-white' : 'text-gray-900'">Primer<span [class]="claro() ? 'text-emerald-300' : 'text-emerald-700'">Paso</span></span>
      }
    </span>`,
})
export class LogoComponent {
  tam = input(34);
  texto = input(true);
  claro = input(false);
}

/** Ilustracion del hero: escalera de logros con tarjetas flotantes. */
@Component({
  selector: 'app-hero-ilustracion',
  template: `
    <svg viewBox="0 0 520 420" class="h-auto w-full" role="img" aria-label="Ilustración: una escalera de logros con insignias, un certificado y una evaluación aprobada">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#047857"/></linearGradient>
        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7f3d0"/><stop offset="1" stop-color="#10b981"/></linearGradient>
      </defs>
      <ellipse cx="260" cy="392" rx="230" ry="16" fill="#d1fae5"/>
      <rect x="40" y="300" width="130" height="92" rx="14" fill="#a7f3d0"/>
      <rect x="190" y="220" width="130" height="172" rx="14" fill="url(#g2)"/>
      <rect x="340" y="120" width="130" height="272" rx="14" fill="url(#g1)"/>
      <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M80 340l14 14 28-30" opacity=".9"/>
        <path d="M232 280l14 14 28-30"/>
      </g>
      <path d="M405 60v-20" stroke="#065f46" stroke-width="6" stroke-linecap="round"/>
      <path d="M405 42h40l-10 14 10 14h-40z" fill="#fbbf24"/>
      <g transform="translate(40 150)">
        <rect width="170" height="86" rx="14" fill="#fff" stroke="#e5e7eb"/>
        <circle cx="34" cy="43" r="20" fill="#047857"/>
        <path d="M24 43l7 7 14-15" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="64" y="28" width="86" height="10" rx="5" fill="#111827"/>
        <rect x="64" y="48" width="64" height="8" rx="4" fill="#d1d5db"/>
      </g>
      <g transform="translate(300 28)">
        <rect width="150" height="74" rx="14" fill="#fff" stroke="#e5e7eb"/>
        <path d="M30 20l5.5 11.4 12.5 1.8-9 8.8 2.1 12.5L30 48.6l-11.1 5.9 2.1-12.5-9-8.8 12.5-1.8z" fill="#fbbf24" transform="scale(.82) translate(8 4)"/>
        <rect x="64" y="24" width="68" height="9" rx="4.5" fill="#111827"/>
        <rect x="64" y="42" width="48" height="8" rx="4" fill="#d1d5db"/>
      </g>
      <g transform="translate(236 118)">
        <rect width="100" height="64" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/>
        <rect x="14" y="14" width="72" height="8" rx="4" fill="#047857"/>
        <rect x="14" y="30" width="54" height="7" rx="3.5" fill="#6ee7b7"/>
        <rect x="14" y="44" width="38" height="7" rx="3.5" fill="#6ee7b7"/>
      </g>
    </svg>`,
})
export class HeroIlustracionComponent {}

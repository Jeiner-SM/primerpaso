import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Reto } from '../../core/models';
import { RetoCardComponent } from '../../shared/reto-card';
import { PageHeaderComponent, VacioComponent } from '../../shared/widgets';

@Component({
  selector: 'app-guardados',
  imports: [RetoCardComponent, PageHeaderComponent, VacioComponent, RouterLink],
  template: `
    <app-page-header titulo="Retos guardados" subtitulo="Tu lista para resolver más tarde." />
    @if (!cargando() && lista().length === 0) {
      <div class="mt-8"><app-vacio titulo="Aún no guardas retos" texto="Usa el marcador de cada tarjeta para guardar los retos que te interesan." icono="bookmark"><a routerLink="/estudiante/retos" class="btn-primary">Explorar retos</a></app-vacio></div>
    }
    <div class="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      @for (r of lista(); track r.id) { <app-reto-card [reto]="r" [link]="['/estudiante/retos', r.id]" [guardable]="true" (alGuardar)="quitar($event)" /> }
    </div>`,
})
export class GuardadosComponent implements OnInit {
  private api = inject(ApiService);
  lista = signal<Reto[]>([]);
  cargando = signal(true);
  ngOnInit() { this.api.guardados().subscribe({ next: l => { this.lista.set(l); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  quitar(r: Reto) { this.api.alternarGuardado(r.id).subscribe(() => this.lista.update(l => l.filter(x => x.id !== r.id))); }
}

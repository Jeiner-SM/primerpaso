import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './config';
import * as M from './models';

/** Punto unico de acceso a la API REST. El JWT lo agrega el interceptor. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private u = (p: string) => `${API_URL}${p}`;

  // ---------- Publico ----------
  statsPublicas() { return this.http.get<M.PublicStats>(this.u('/public/stats')); }
  retosPublicos() { return this.http.get<M.Reto[]>(this.u('/public/retos')); }
  empresasPublicas() { return this.http.get<M.EmpresaPublica[]>(this.u('/public/empresas')); }
  logrosPublicos() { return this.http.get<M.Logro[]>(this.u('/public/logros')); }
  contacto(b: { nombre: string; email: string; asunto: string; mensaje: string }) { return this.http.post<void>(this.u('/public/contacto'), b); }
  verificarCertificado(codigo: string) { return this.http.get<M.Certificado>(this.u(`/public/certificados/${encodeURIComponent(codigo)}`)); }
  cvPublico(slug: string) { return this.http.get<M.PerfilPublico>(this.u(`/public/cv/${encodeURIComponent(slug)}`)); }

  // ---------- Cuenta (todos los roles) ----------
  notificaciones() { return this.http.get<M.Notificacion[]>(this.u('/notificaciones')); }
  noLeidas() { return this.http.get<{ cantidad: number }>(this.u('/notificaciones/no-leidas')); }
  marcarLeida(id: number) { return this.http.patch<void>(this.u(`/notificaciones/${id}/leida`), {}); }
  leerTodas() { return this.http.patch<void>(this.u('/notificaciones/leer-todas'), {}); }
  cambiarPassword(actual: string, nueva: string) { return this.http.post<void>(this.u('/cuenta/password'), { actual, nueva }); }

  // ---------- Estudiante ----------
  resumenEstudiante() { return this.http.get<M.EstudianteResumen>(this.u('/estudiante/resumen')); }
  retos(f: { categoria?: string; dificultad?: string; q?: string } = {}) {
    const params: Record<string, string> = {};
    if (f.categoria) params['categoria'] = f.categoria;
    if (f.dificultad) params['dificultad'] = f.dificultad;
    if (f.q) params['q'] = f.q;
    return this.http.get<M.Reto[]>(this.u('/estudiante/retos'), { params });
  }
  reto(id: number) { return this.http.get<M.Reto>(this.u(`/estudiante/retos/${id}`)); }
  alternarGuardado(id: number) { return this.http.post<{ guardado: boolean }>(this.u(`/estudiante/retos/${id}/guardar`), {}); }
  guardados() { return this.http.get<M.Reto[]>(this.u('/estudiante/guardados')); }
  miPostulacion(retoId: number) { return this.http.get<M.Postulacion | null>(this.u(`/estudiante/retos/${retoId}/mi-postulacion`)); }
  postular(retoId: number, archivo: File, comentario: string) {
    const fd = new FormData();
    fd.append('archivo', archivo);
    if (comentario.trim()) fd.append('comentario', comentario.trim());
    return this.http.post<M.Postulacion>(this.u(`/estudiante/retos/${retoId}/postulaciones`), fd);
  }
  misPostulaciones() { return this.http.get<M.Postulacion[]>(this.u('/estudiante/postulaciones')); }
  entrevistasEstudiante() { return this.http.get<M.Entrevista[]>(this.u('/estudiante/entrevistas')); }
  responderEntrevista(id: number, acepta: boolean, nota: string) { return this.http.post<M.Entrevista>(this.u(`/estudiante/entrevistas/${id}/respuesta`), { acepta, nota }); }
  certificadosEstudiante() { return this.http.get<M.Certificado[]>(this.u('/estudiante/certificados')); }
  perfilEstudiante() { return this.http.get<M.PerfilEstudiante>(this.u('/estudiante/perfil')); }
  actualizarPerfilEstudiante(b: M.PerfilEstudianteUpdate) { return this.http.put<M.PerfilEstudiante>(this.u('/estudiante/perfil'), b); }
  descargarAdjuntoEstudiante(retoId: number, nombre: string) { return this.descargar(this.u(`/estudiante/retos/${retoId}/adjunto`), nombre); }
  descargarMiSolucion(id: number, nombre: string) { return this.descargar(this.u(`/estudiante/postulaciones/${id}/archivo`), nombre); }

  // ---------- Empresa ----------
  statsEmpresa() { return this.http.get<M.EmpresaStats>(this.u('/empresa/stats')); }
  actividad() { return this.http.get<M.ActividadReciente[]>(this.u('/empresa/actividad')); }
  candidatos() { return this.http.get<M.CandidatoResumen[]>(this.u('/empresa/candidatos')); }
  retosEmpresa() { return this.http.get<M.Reto[]>(this.u('/empresa/retos')); }
  retoEmpresa(id: number) { return this.http.get<M.Reto>(this.u(`/empresa/retos/${id}`)); }
  crearReto(d: M.RetoRequest, adj: File | null) { return this.http.post<M.Reto>(this.u('/empresa/retos'), this.multipart('adjunto', d, adj)); }
  actualizarReto(id: number, d: M.RetoRequest, adj: File | null) { return this.http.put<M.Reto>(this.u(`/empresa/retos/${id}`), this.multipart('adjunto', d, adj)); }
  publicarReto(id: number) { return this.http.patch<M.Reto>(this.u(`/empresa/retos/${id}/publicar`), {}); }
  cerrarReto(id: number) { return this.http.patch<M.Reto>(this.u(`/empresa/retos/${id}/cerrar`), {}); }
  eliminarReto(id: number) { return this.http.delete<void>(this.u(`/empresa/retos/${id}`)); }
  postulacionesDeReto(retoId: number) { return this.http.get<M.PostulacionAnonima[]>(this.u(`/empresa/retos/${retoId}/postulaciones`)); }
  evaluar(id: number, b: M.EvaluacionRequest) { return this.http.post<M.PostulacionAnonima>(this.u(`/empresa/postulaciones/${id}/evaluacion`), b); }
  descargarSolucion(id: number, nombre: string) { return this.descargar(this.u(`/empresa/postulaciones/${id}/archivo`), nombre); }
  descargarAdjuntoEmpresa(retoId: number, nombre: string) { return this.descargar(this.u(`/empresa/retos/${retoId}/adjunto`), nombre); }
  emitirCertificado(postulacionId: number) { return this.http.post<M.Certificado>(this.u(`/empresa/postulaciones/${postulacionId}/certificado`), {}); }
  proponerEntrevista(postulacionId: number, b: M.EntrevistaRequest) { return this.http.post<M.Entrevista>(this.u(`/empresa/postulaciones/${postulacionId}/entrevista`), b); }
  entrevistasEmpresa() { return this.http.get<M.Entrevista[]>(this.u('/empresa/entrevistas')); }
  cancelarEntrevista(id: number) { return this.http.patch<M.Entrevista>(this.u(`/empresa/entrevistas/${id}/cancelar`), {}); }
  entrevistaRealizada(id: number) { return this.http.patch<M.Entrevista>(this.u(`/empresa/entrevistas/${id}/realizada`), {}); }
  certificadosEmpresa() { return this.http.get<M.Certificado[]>(this.u('/empresa/certificados')); }
  perfilEmpresa() { return this.http.get<M.PerfilEmpresa>(this.u('/empresa/perfil')); }
  actualizarPerfilEmpresa(b: M.PerfilEmpresaUpdate) { return this.http.put<M.PerfilEmpresa>(this.u('/empresa/perfil'), b); }
  subirLogo(logo: File) { const fd = new FormData(); fd.append('logo', logo); return this.http.post<M.PerfilEmpresa>(this.u('/empresa/perfil/logo'), fd); }

  // ---------- Admin ----------
  resumenAdmin() { return this.http.get<M.AdminResumen>(this.u('/admin/resumen')); }
  usuarios() { return this.http.get<M.UsuarioAdmin[]>(this.u('/admin/usuarios')); }
  bloquear(id: number, bloqueado: boolean) { return this.http.patch<M.UsuarioAdmin>(this.u(`/admin/usuarios/${id}/bloqueo`), {}, { params: { bloqueado } }); }
  empresasAdmin() { return this.http.get<M.EmpresaAdmin[]>(this.u('/admin/empresas')); }
  verificarEmpresa(id: number, verificada: boolean) { return this.http.patch<M.EmpresaAdmin>(this.u(`/admin/empresas/${id}/verificacion`), {}, { params: { verificada } }); }
  retosAdmin() { return this.http.get<M.Reto[]>(this.u('/admin/retos')); }
  cerrarRetoAdmin(id: number) { return this.http.patch<M.Reto>(this.u(`/admin/retos/${id}/cerrar`), {}); }
  destacarReto(id: number, destacado: boolean) { return this.http.patch<M.Reto>(this.u(`/admin/retos/${id}/destacar`), {}, { params: { destacado } }); }
  insigniasAdmin() { return this.http.get<M.InsigniaOtorgada[]>(this.u('/admin/insignias')); }
  logrosAdmin() { return this.http.get<M.Logro[]>(this.u('/admin/logros')); }
  crearLogro(b: M.LogroRequest) { return this.http.post<M.Logro>(this.u('/admin/logros'), b); }
  actualizarLogro(id: number, b: M.LogroRequest) { return this.http.put<M.Logro>(this.u(`/admin/logros/${id}`), b); }
  subirImagenLogro(id: number, img: File) { const fd = new FormData(); fd.append('imagen', img); return this.http.post<M.Logro>(this.u(`/admin/logros/${id}/imagen`), fd); }
  quitarImagenLogro(id: number) { return this.http.delete<M.Logro>(this.u(`/admin/logros/${id}/imagen`)); }
  certificadosAdmin() { return this.http.get<M.Certificado[]>(this.u('/admin/certificados')); }
  mensajes() { return this.http.get<M.Mensaje[]>(this.u('/admin/mensajes')); }
  atenderMensaje(id: number, atendido: boolean) { return this.http.patch<M.Mensaje>(this.u(`/admin/mensajes/${id}/atendido`), {}, { params: { atendido } }); }
  auditoria() { return this.http.get<M.Auditoria[]>(this.u('/admin/auditoria')); }

  // ---------- Utilidades ----------
  private multipart(parte: string, data: unknown, archivo: File | null): FormData {
    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    if (archivo) fd.append(parte, archivo);
    return fd;
  }

  /** Descarga autenticada: se pide como blob (con el JWT) y se dispara la descarga del navegador. */
  private descargar(url: string, nombreSugerido: string): Observable<void> {
    return new Observable<void>(obs => {
      this.http.get(url, { responseType: 'blob', observe: 'response' }).subscribe({
        next: (r: HttpResponse<Blob>) => {
          const nombre = this.nombreDe(r.headers.get('Content-Disposition')) ?? nombreSugerido;
          const a = document.createElement('a');
          const objUrl = URL.createObjectURL(r.body as Blob);
          a.href = objUrl; a.download = nombre; a.click();
          URL.revokeObjectURL(objUrl);
          obs.next(); obs.complete();
        },
        error: e => obs.error(e),
      });
    });
  }

  private nombreDe(cd: string | null): string | null {
    if (!cd) return null;
    const utf = /filename\*=UTF-8''([^;]+)/i.exec(cd);
    if (utf) return decodeURIComponent(utf[1]);
    const simple = /filename="?([^";]+)"?/i.exec(cd);
    return simple ? simple[1] : null;
  }
}

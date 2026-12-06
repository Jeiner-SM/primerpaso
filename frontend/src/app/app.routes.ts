import { Routes } from '@angular/router';
import { authGuard, dashboardRedirectGuard, publicGuard, roleGuard } from './core/guards';

const shell = () => import('./layout/shell').then(m => m.ShellComponent);

/** Paginas comunes a los tres roles (se montan bajo cada area). */
const comunes: Routes = [
  { path: 'notificaciones', loadComponent: () => import('./pages/comun/notificaciones').then(m => m.NotificacionesPageComponent) },
  { path: 'cuenta', loadComponent: () => import('./pages/comun/cuenta').then(m => m.CuentaComponent) },
  { path: 'ayuda', loadComponent: () => import('./pages/comun/ayuda').then(m => m.AyudaComponent) },
];

/**
 * Separacion publico / privado:
 *  - '', /login, /registro  -> publicGuard: con sesion activa se redirige al dashboard del rol (la landing solo se ve deslogueado).
 *  - /verificar y /cv/:slug -> publicas para cualquiera (verificacion de certificados y CV compartido).
 *  - /estudiante | /empresa | /admin -> authGuard + roleGuard con carga perezosa.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [publicGuard], loadComponent: () => import('./pages/public/landing').then(m => m.LandingComponent) },
  { path: 'login', canActivate: [publicGuard], loadComponent: () => import('./pages/public/login').then(m => m.LoginComponent) },
  { path: 'registro', canActivate: [publicGuard], loadComponent: () => import('./pages/public/registro').then(m => m.RegistroComponent) },
  { path: 'verificar', loadComponent: () => import('./pages/public/verificar').then(m => m.VerificarComponent) },
  { path: 'verificar/:codigo', loadComponent: () => import('./pages/public/verificar').then(m => m.VerificarComponent) },
  { path: 'cv/:slug', loadComponent: () => import('./pages/public/cv-publico').then(m => m.CvPublicoComponent) },

  { path: 'dashboard', canActivate: [authGuard, dashboardRedirectGuard], children: [] },

  {
    path: 'estudiante', canActivate: [authGuard, roleGuard], data: { roles: ['ROLE_ESTUDIANTE'] }, loadComponent: shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/estudiante/dashboard').then(m => m.EstudianteDashboardComponent) },
      { path: 'retos', loadComponent: () => import('./pages/estudiante/explorar').then(m => m.ExplorarComponent) },
      { path: 'retos/:id', loadComponent: () => import('./pages/estudiante/reto-detalle').then(m => m.RetoDetalleComponent) },
      { path: 'guardados', loadComponent: () => import('./pages/estudiante/guardados').then(m => m.GuardadosComponent) },
      { path: 'postulaciones', loadComponent: () => import('./pages/estudiante/postulaciones').then(m => m.MisPostulacionesComponent) },
      { path: 'entrevistas', loadComponent: () => import('./pages/estudiante/entrevistas').then(m => m.EntrevistasEstudianteComponent) },
      { path: 'certificados', loadComponent: () => import('./pages/estudiante/certificados').then(m => m.CertificadosEstudianteComponent) },
      { path: 'perfil', loadComponent: () => import('./pages/estudiante/nuevo-cv').then(m => m.NuevoCvComponent) },
      ...comunes,
    ],
  },
  {
    path: 'empresa', canActivate: [authGuard, roleGuard], data: { roles: ['ROLE_EMPRESA'] }, loadComponent: shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/empresa/dashboard').then(m => m.EmpresaDashboardComponent) },
      { path: 'retos', loadComponent: () => import('./pages/empresa/retos').then(m => m.EmpresaRetosComponent) },
      { path: 'retos/nuevo', loadComponent: () => import('./pages/empresa/reto-form').then(m => m.RetoFormComponent) },
      { path: 'retos/:id/editar', loadComponent: () => import('./pages/empresa/reto-form').then(m => m.RetoFormComponent) },
      { path: 'retos/:id/soluciones', loadComponent: () => import('./pages/empresa/soluciones').then(m => m.SolucionesComponent) },
      { path: 'candidatos', loadComponent: () => import('./pages/empresa/candidatos').then(m => m.CandidatosComponent) },
      { path: 'entrevistas', loadComponent: () => import('./pages/empresa/entrevistas').then(m => m.EntrevistasEmpresaComponent) },
      { path: 'certificados', loadComponent: () => import('./pages/empresa/certificados').then(m => m.CertificadosEmpresaComponent) },
      { path: 'perfil', loadComponent: () => import('./pages/empresa/perfil').then(m => m.PerfilEmpresaComponent) },
      ...comunes,
    ],
  },
  {
    path: 'admin', canActivate: [authGuard, roleGuard], data: { roles: ['ROLE_ADMIN'] }, loadComponent: shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/admin/dashboard').then(m => m.AdminDashboardComponent) },
      { path: 'usuarios', loadComponent: () => import('./pages/admin/usuarios').then(m => m.AdminUsuariosComponent) },
      { path: 'empresas', loadComponent: () => import('./pages/admin/empresas').then(m => m.AdminEmpresasComponent) },
      { path: 'retos', loadComponent: () => import('./pages/admin/retos').then(m => m.AdminRetosComponent) },
      { path: 'logros', loadComponent: () => import('./pages/admin/logros').then(m => m.AdminLogrosComponent) },
      { path: 'insignias', loadComponent: () => import('./pages/admin/insignias').then(m => m.AdminInsigniasComponent) },
      { path: 'certificados', loadComponent: () => import('./pages/admin/certificados').then(m => m.AdminCertificadosComponent) },
      { path: 'mensajes', loadComponent: () => import('./pages/admin/mensajes').then(m => m.AdminMensajesComponent) },
      { path: 'auditoria', loadComponent: () => import('./pages/admin/auditoria').then(m => m.AdminAuditoriaComponent) },
      ...comunes,
    ],
  },

  { path: 'forbidden', loadComponent: () => import('./pages/public/estado').then(m => m.ForbiddenComponent) },
  { path: '**', loadComponent: () => import('./pages/public/estado').then(m => m.NotFoundComponent) },
];

export type Rol = 'ROLE_ESTUDIANTE' | 'ROLE_EMPRESA' | 'ROLE_ADMIN';
export type Dificultad = 'BASICA' | 'MEDIA' | 'ALTA';
export type EstadoReto = 'BORRADOR' | 'PUBLICADO' | 'CERRADO';
export type EstadoPostulacion = 'ENVIADA' | 'PRESELECCIONADA' | 'APROBADA' | 'RECHAZADA';
export type EstadoEntrevista = 'PROPUESTA' | 'CONFIRMADA' | 'DECLINADA' | 'CANCELADA' | 'REALIZADA';
export type Modalidad = 'VIRTUAL' | 'PRESENCIAL';

export interface AuthResponse { token: string | null; id: number; email: string; nombre: string; rol: Rol; }
export interface SessionUser { id: number; email: string; nombre: string; rol: Rol; }
export interface Habilidad { nombre: string; nivel: number; }

export interface RegistroEstudiante {
  nombres: string; apellidos: string; email: string; password: string; fechaNacimiento: string | null;
  carrera: string; areasInteres: string[]; habilidades: Habilidad[];
}
export interface RegistroEmpresa {
  email: string; password: string; razonSocial: string; ruc: string; sector: string;
  descripcion: string; sitioWeb: string; ciudad: string; nombreContacto: string;
}

export interface Reto {
  id: number; titulo: string; descripcion: string; categoria: string; dificultad: Dificultad; fechaLimite: string;
  estado: EstadoReto; vencido: boolean; empresaId: number; empresaNombre: string; empresaSector: string;
  empresaLogoUrl: string | null; empresaVerificada: boolean; adjuntoNombre: string | null;
  yaPostulado: boolean | null; numPostulaciones: number | null; guardado: boolean | null;
  entregable: string | null; criterios: string | null; habilidades: string[]; duracionHoras: number | null;
  ofreceCertificado: boolean; ofreceEntrevista: boolean; destacado: boolean;
}
export interface RetoRequest {
  titulo: string; descripcion: string; categoria: string; dificultad: Dificultad; fechaLimite: string;
  entregable: string; criterios: string; habilidades: string; duracionHoras: number | null;
  ofreceCertificado: boolean; ofreceEntrevista: boolean; publicar: boolean;
}

export interface Entrevista {
  id: number; postulacionId: number; retoId: number; retoTitulo: string; empresaNombre: string;
  candidato: string | null; codigoAnonimo: string | null; fechaHora: string; modalidad: Modalidad;
  lugarOEnlace: string; mensaje: string | null; estado: EstadoEntrevista; respuesta: string | null; creadaEn: string;
}
export interface EntrevistaRequest { fechaHora: string; modalidad: Modalidad; lugarOEnlace: string; mensaje: string; }

export interface Certificado {
  codigo: string; estudiante: string; retoTitulo: string; categoria: string; empresaNombre: string;
  empresaLogoUrl: string | null; empresaVerificada: boolean; puntaje: number | null; emitidoEn: string;
}

export interface Postulacion {
  id: number; retoId: number; retoTitulo: string; empresaNombre: string; estado: EstadoPostulacion;
  feedback: string | null; comentario: string | null; archivoNombre: string; enviadoEn: string; evaluadoEn: string | null;
  puntaje: number | null; calidad: number | null; creatividad: number | null; claridad: number | null;
  certificadoCodigo: string | null; entrevista: Entrevista | null;
}
export interface Candidato { nombre: string; email: string; carrera: string | null; ciudad: string | null; }
export interface PostulacionAnonima {
  id: number; retoId: number; retoTitulo: string; codigoAnonimo: string; estado: EstadoPostulacion;
  comentario: string | null; archivoNombre: string; feedback: string | null; enviadoEn: string; evaluadoEn: string | null;
  calidad: number | null; creatividad: number | null; claridad: number | null; puntaje: number | null;
  candidato: Candidato | null; certificadoCodigo: string | null; entrevista: Entrevista | null;
}
export interface EvaluacionRequest { estado: EstadoPostulacion; feedback: string; calidad: number; creatividad: number; claridad: number; }

export interface Logro {
  id: number; nombre: string; descripcion: string | null; iconoKey: string; color: string; imagenUrl: string | null;
  categoria: string | null; umbral: number; activo: boolean; totalOtorgados: number;
}
export interface LogroRequest { nombre: string; descripcion: string; iconoKey: string; color: string; categoria: string; umbral: number; activo: boolean; }
export interface LogroProgreso { logro: Logro; actual: number; obtenido: boolean; obtenidoEn: string | null; }
export interface Insignia { id: number; titulo: string; empresaNombre: string; categoria: string; obtenidaEn: string; }
export interface InsigniaOtorgada { origen: 'RETO' | 'LOGRO'; titulo: string; detalle: string; estudiante: string; fecha: string; }

export interface PerfilEstudiante {
  nombres: string; apellidos: string; email: string; fechaNacimiento: string | null; carrera: string | null;
  descripcion: string | null; ciudad: string | null; linkedin: string | null; portafolio: string | null;
  perfilPublico: boolean; slug: string; areasInteres: string[]; habilidades: Habilidad[]; insignias: Insignia[];
  logros: LogroProgreso[]; certificados: Certificado[]; retosAprobados: number; totalPostulaciones: number; promedioPuntaje: number | null;
}
export interface PerfilEstudianteUpdate {
  nombres: string; apellidos: string; carrera: string; descripcion: string; ciudad: string; linkedin: string;
  portafolio: string; perfilPublico: boolean; areasInteres: string[]; habilidades: Habilidad[];
}
export interface PerfilPublico {
  nombre: string; carrera: string | null; descripcion: string | null; ciudad: string | null; linkedin: string | null;
  portafolio: string | null; areasInteres: string[]; habilidades: Habilidad[]; insignias: Insignia[];
  logros: Logro[]; certificados: Certificado[];
}
export interface PerfilEmpresa {
  email: string; razonSocial: string; ruc: string; sector: string; descripcion: string | null; sitioWeb: string | null;
  ciudad: string | null; nombreContacto: string; logoUrl: string | null; verificada: boolean;
}
export interface PerfilEmpresaUpdate { razonSocial: string; sector: string; descripcion: string; sitioWeb: string; ciudad: string; nombreContacto: string; }

export interface Notificacion { id: number; tipo: string; titulo: string; mensaje: string | null; enlace: string | null; leida: boolean; creadaEn: string; }

export interface EstudianteResumen {
  retosDisponibles: number; enviadas: number; aprobadas: number; certificados: number; logrosObtenidos: number;
  entrevistasPendientes: number; guardados: number; promedioPuntaje: number | null; proximoLogro: LogroProgreso | null;
  proximosCierres: Reto[]; recomendados: Reto[];
}
export interface EmpresaStats {
  retosPublicados: number; retosBorrador: number; retosCerrados: number; totalPostulaciones: number; pendientes: number;
  preseleccionadas: number; aprobadas: number; rechazadas: number; certificadosEmitidos: number;
  entrevistasPendientes: number; puntajePromedio: number | null;
}
export interface CandidatoResumen {
  postulacionId: number; retoId: number; retoTitulo: string; codigoAnonimo: string; candidato: Candidato;
  puntaje: number | null; certificadoCodigo: string | null; entrevistaEstado: EstadoEntrevista | null; evaluadoEn: string | null;
}
export interface ActividadReciente { postulacionId: number; retoId: number; retoTitulo: string; codigoAnonimo: string; estado: EstadoPostulacion; enviadoEn: string; }

export interface Par { etiqueta: string; valor: number; }
export interface AdminStats {
  totalEmpresas: number; empresasVerificadas: number; totalEstudiantes: number; retosActivos: number; totalRetos: number;
  totalPostulaciones: number; postulacionesEnviadas: number; aprobadas: number; rechazadas: number; insigniasOtorgadas: number;
  logrosOtorgados: number; certificadosEmitidos: number; usuariosBloqueados: number; mensajesPendientes: number;
}
export interface UsuarioAdmin { id: number; email: string; nombre: string; rol: Rol; bloqueado: boolean; creadoEn: string; ultimoAcceso: string | null; }
export interface AdminResumen { stats: AdminStats; ultimosUsuarios: UsuarioAdmin[]; retosPorCategoria: Par[]; topEmpresas: Par[]; }
export interface EmpresaAdmin { id: number; usuarioId: number; razonSocial: string; ruc: string; sector: string; email: string; verificada: boolean; bloqueada: boolean; retos: number; creadoEn: string; }
export interface Mensaje { id: number; nombre: string; email: string; asunto: string; mensaje: string; atendido: boolean; creadaEn: string; }
export interface Auditoria { id: number; actor: string; accion: string; detalle: string | null; creadaEn: string; }

export interface PublicStats { empresas: number; estudiantes: number; retosActivos: number; insignias: number; certificados: number; }
export interface EmpresaPublica { nombre: string; sector: string; logoUrl: string | null; verificada: boolean; }

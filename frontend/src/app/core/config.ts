/**
 * Direccion del backend Spring Boot.
 *  - Mientras desarrollas con `npm start` (puerto 4200) usa http://localhost:8080.
 *  - Publicada (o servida por el propio backend) usa la misma direccion del sitio: no hay que configurar nada.
 *  - Si algun dia separas frontend y backend, escribe aqui la URL del backend (por ejemplo https://mi-api.onrender.com).
 */
const API_REMOTA = '';
const modoDesarrollo = typeof location !== 'undefined' && location.port === '4200';
export const API_ORIGIN = modoDesarrollo ? 'http://localhost:8080' : API_REMOTA;
export const API_URL = API_ORIGIN + '/api';

/** Convierte una ruta relativa del backend (ej. /api/public/logos/x.png) en URL absoluta. */
export const mediaUrl = (path?: string | null): string | null => (path ? API_ORIGIN + path : null);

export const AREAS = ['Desarrollo de Software', 'Marketing', 'Logística', 'Diseño', 'Datos', 'Finanzas', 'Recursos Humanos', 'Operaciones'];
export const SECTORES = ['Retail', 'Tecnología', 'Datos y analítica', 'Logística', 'Finanzas', 'Educación', 'Salud', 'Manufactura', 'Servicios', 'Otro'];

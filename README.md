# PrimerPaso – Plataforma de validación de talento

Backend **Spring Boot 3.5 (Java 17+)** + Frontend **Angular 21 + Tailwind CSS 4** + **PostgreSQL**.

## 1. Requisitos
- Java 17 o superior y Maven 3.9+
- Node.js 22.12+ y npm
- PostgreSQL 14+ (o Docker)

## 2. Base de datos
PostgreSQL no crea la *base* sola; Hibernate (`ddl-auto=update`) crea las *tablas* al arrancar.

Con Docker (crea la BD `primerpaso`):
```bash
cd backend && docker compose up -d
```
Sin Docker: `CREATE DATABASE primerpaso;` y ajusta `DB_URL`, `DB_USER`, `DB_PASSWORD`.

## 3. Backend
```bash
cd backend
mvn spring-boot:run          # http://localhost:8080
```
Variables opcionales: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (≥ 32 caracteres), `CORS_ORIGINS`, `UPLOAD_DIR`, `SEED_DEMO=false`.

Al arrancar se crean los roles y estos usuarios:

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@primerpaso.com | Admin123! |
| Empresa (demo) | empresa@primerpaso.com | Empresa123! |
| Estudiante (demo) | estudiante@primerpaso.com | Estudiante123! |

(Con `SEED_DEMO=false` solo se crea el Admin. **Cambia estas contraseñas fuera de desarrollo.**)

## 4. Frontend
```bash
cd frontend
npm install
npm start                    # http://localhost:4200
```
La URL del backend está en `src/app/core/config.ts` (`API_ORIGIN`).

## 5. Qué incluye (versión 2)
**Público:** landing completa (hero con logo e ilustración, cifras, cómo funciona, para estudiantes / para empresas, funciones, logros desbloqueables, retos abiertos, empresas participantes con sello de verificación, verificador de certificados, preguntas frecuentes, formulario de contacto y pie de página), login, registro, **/verificar/:codigo** (verificación pública de certificados) y **/cv/:slug** (Nuevo CV compartible).
Con sesión iniciada, `/`, `/login` y `/registro` redirigen al panel del rol.

**Estudiante:** inicio con métricas, próximo logro y recomendados · explorar retos (filtros, orden, guardar) · guardados · detalle del reto (escudo de anonimato, qué entregar, criterios, recompensas) · mis soluciones con puntaje y rúbrica · entrevistas (confirmar/declinar) · certificados (ver, imprimir/PDF, copiar enlace) · Mi Nuevo CV (habilidades, logros con progreso, insignias, perfil público) · notificaciones · mi cuenta · ayuda.

**Empresa:** panel con embudo y actividad · mis retos (crear/editar/publicar/cerrar, con entregable, criterios, habilidades, duración y recompensas) · evaluación a ciegas con **rúbrica** (calidad, creatividad, claridad), preseleccionar/aprobar/rechazar · al aprobar se revela el candidato y se puede **emitir certificado** y **programar entrevista** · banco de talento · agenda de entrevistas · certificados emitidos · perfil con logo y sello de verificación.

**Admin:** panel con métricas y gráficos · usuarios (buscar, bloquear, exportar CSV) · empresas (verificar) · retos (destacar, cerrar) · **logros y umbrales** (nombre, icono o imagen propia, color, cuántos retos aprobados lo desbloquean, área) · insignias otorgadas · certificados · mensajes de contacto · auditoría.

**Accesibilidad y responsividad:** enlace «saltar al contenido», navegación por teclado y foco visible, etiquetas ARIA, tablas con cabeceras, mensajes `aria-live`, panel de accesibilidad (tamaño de texto, alto contraste, reducir animaciones), respeto a `prefers-reduced-motion`, diseño adaptable de móvil a escritorio.

## 6. Publicar en internet
Ver **DEPLOY.md** (un solo servicio en Render + Supabase, todo gratis).

## 7. Si ya tenías la versión 1 en Supabase
- Conserva tu `application.properties` (con tus datos de Supabase y tu JWT). Copia solo `src/` del nuevo backend y vuelve a poner tu archivo.
- Hibernate (`ddl-auto=update`) agrega las columnas y tablas nuevas solo al arrancar.
- Al arrancar también se elimina la restricción antigua de estados de `postulaciones` (hace falta para «Preseleccionada»).
- Se crean los logros por defecto y, con `SEED_DEMO=true`, datos de demostración adicionales (retos, soluciones, certificado y entrevista de ejemplo).
- Vuelve a correr en el SQL Editor de Supabase el bloque que activa Row Level Security, porque hay tablas nuevas.

## 8. Seguridad
- Spring Security stateless + JWT (HS256), contraseñas con BCrypt, `@PreAuthorize` por rol y reglas por prefijo de ruta.
- El filtro JWT consulta la BD en cada petición: un usuario bloqueado pierde acceso al instante.
- Archivos: nombre UUID, extensión + tamaño + *magic bytes* validados, protección contra path traversal.
- Anonimato: durante la evaluación la empresa solo ve un código; nombre y correo se revelan únicamente tras aprobar. La edad nunca se expone. El CV público oculta correo y fecha de nacimiento.
- Angular: `authGuard`, `roleGuard`, `publicGuard`, `jwtInterceptor`, `errorInterceptor` (401 → cierra sesión).

# Publicar PrimerPaso gratis en UN solo servicio (Render + Supabase)

El backend (Spring Boot) también sirve el frontend (Angular): una sola dirección para todo.
Supabase guarda la base de datos y los archivos.

## 1. GitHub
1. Crea una cuenta en github.com e instala Git (git-scm.com).
2. Crea un repositorio **privado** llamado `primerpaso` (sin README).
3. En la carpeta del proyecto (la que contiene `backend`, `frontend` y `Dockerfile`):
```
git init
git add .
git commit -m "PrimerPaso"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/primerpaso.git
git push -u origin main
```
El `application.properties` de este proyecto NO tiene secretos. Si quieres ejecutarlo en tu computadora con tus datos de Supabase, crea
`backend/src/main/resources/application-local.properties` (está en `.gitignore`, no se sube) y ejecuta:
`mvn spring-boot:run -Dspring-boot.run.profiles=local`

## 2. Render
1. render.com → New → **Web Service** → conecta tu repositorio `primerpaso`.
2. **Root Directory: déjalo vacío.** Language: **Docker**. Instance Type: **Free**.
3. Health Check Path: `/api/public/stats`
4. Environment Variables:

| Variable | Valor |
|---|---|
| DB_URL | `jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| DB_USER | `postgres.cyzywouabvsvppzuymyc` |
| DB_PASSWORD | tu contraseña de la base de datos de Supabase |
| JWT_SECRET | texto aleatorio de 40+ caracteres (letras y números) |
| ADMIN_PASSWORD | contraseña fuerte del administrador |
| SUPABASE_URL | `https://cyzywouabvsvppzuymyc.supabase.co` |
| SUPABASE_SERVICE_KEY | clave secreta (service_role) de Supabase → Project Settings → API |
| SEED_DEMO | `true` (datos de demostración) o `false` |

5. Create Web Service. La primera construcción tarda varios minutos (compila Angular y Spring Boot).
6. Tu aplicación quedará en `https://TU-SERVICIO.onrender.com` (frontend y API juntos).

## 3. Supabase
Corre una vez en el SQL Editor el bloque que activa Row Level Security en todas las tablas.

## 4. Límites del plan gratuito
- Render duerme el servicio tras ~15 minutos sin visitas; despertarlo puede tardar más de 1 minuto. Abre el enlace 3–5 minutos antes de una presentación.
- Los archivos van a Supabase Storage (SUPABASE_URL + SUPABASE_SERVICE_KEY). Sin ellas se pierden al reiniciar.
- Supabase pausa los proyectos gratuitos tras un tiempo sin uso; se reanuda desde su panel.

## 5. Problemas frecuentes
- Pantalla en blanco o «No se pudo conectar»: el servicio está despertando; espera y recarga.
- Fallo en la construcción (build): copia el final del log de Render y consúltalo.
- Error de base de datos: revisa DB_URL (con `jdbc:postgresql://`), DB_USER (con el punto) y DB_PASSWORD.


package com.primerpaso.service;
 
import com.primerpaso.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
 
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
 
/**
 * Almacena archivos (logos, adjuntos de retos y soluciones). Dos modos:
 *  - LOCAL (por defecto): carpeta uploads/. Sirve para desarrollo; en hosting gratuito el disco es temporal.
 *  - SUPABASE STORAGE: se activa definiendo app.storage.supabase.url y app.storage.supabase.key. Los archivos
 *    persisten y el bucket es privado: solo el backend (con la clave de servicio) puede leerlos o escribirlos.
 * En ambos modos: nombre UUID (nunca el del cliente), validacion de extension, tamano y primeros bytes (magic bytes).
 */
@Service
public class FileStorageService {
    public static final Set<String> ENTREGABLE_EXT = Set.of("zip", "pdf");
    public static final Set<String> ADJUNTO_EXT = Set.of("zip", "pdf", "xlsx", "csv", "docx");
    public static final Set<String> LOGO_EXT = Set.of("png", "jpg", "jpeg", "webp");
    public static final long MAX_ENTREGABLE = 10L * 1024 * 1024;
    public static final long MAX_LOGO = 2L * 1024 * 1024;
 
    public record Almacenado(String nombreGuardado, String nombreOriginal) {}
    public record Descarga(Resource recurso, String nombre) {}
 
    private final Path raiz;
    private final boolean remoto;
    private final String urlBase;
    private final String clave;
    private final String bucket;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
 
    public FileStorageService(@Value("${app.upload-dir}") String dir,
                              @Value("${app.storage.supabase.url:}") String supabaseUrl,
                              @Value("${app.storage.supabase.key:}") String supabaseKey,
                              @Value("${app.storage.supabase.bucket:primerpaso}") String bucket) {
        this.raiz = Paths.get(dir).toAbsolutePath().normalize();
        this.remoto = !supabaseUrl.isBlank() && !supabaseKey.isBlank();
        this.urlBase = remoto ? supabaseUrl.trim().replaceAll("/+$", "") + "/storage/v1" : "";
        this.clave = supabaseKey.trim();
        this.bucket = bucket.trim();
        try {
            for (String sub : new String[]{"logos", "retos", "soluciones"}) Files.createDirectories(raiz.resolve(sub));
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo crear el directorio de subidas", e);
        }
        if (remoto) crearBucketSiNoExiste();
    }
 
    // ---------------- Guardar ----------------
 
    public Almacenado guardar(MultipartFile file, String subdir, Set<String> permitidas, long maxBytes) {
        if (file == null || file.isEmpty()) throw ApiException.badRequest("Debes adjuntar un archivo");
        if (file.getSize() > maxBytes) throw ApiException.badRequest("El archivo supera el máximo de " + (maxBytes / 1024 / 1024) + " MB");
        String original = StringUtils.cleanPath(file.getOriginalFilename() == null ? "archivo" : file.getOriginalFilename());
        if (original.contains("..")) throw ApiException.badRequest("Nombre de archivo inválido");
        String ext = StringUtils.getFilenameExtension(original);
        ext = ext == null ? "" : ext.toLowerCase(Locale.ROOT);
        if (!permitidas.contains(ext)) throw ApiException.badRequest("Formato no permitido. Se aceptan: " + String.join(", ", permitidas));
        verificarFirma(file, ext);
        String guardado = UUID.randomUUID() + "." + ext;
        try {
            if (remoto) {
                subir(subdir + "/" + guardado, file.getBytes(), mime(ext));
            } else {
                try (InputStream in = file.getInputStream()) {
                    Files.copy(in, raiz.resolve(subdir).resolve(guardado), StandardCopyOption.REPLACE_EXISTING);
                }
            }
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo guardar el archivo");
        }
        return new Almacenado(guardado, original);
    }
 
    /** Guarda bytes generados por el sistema (por ejemplo, entregables de demostracion). */
    public Almacenado guardarBytes(String subdir, String ext, String nombreOriginal, byte[] datos) {
        String guardado = UUID.randomUUID() + "." + ext;
        try {
            if (remoto) subir(subdir + "/" + guardado, datos, mime(ext));
            else Files.write(raiz.resolve(subdir).resolve(guardado), datos);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo guardar el archivo de demostración", e);
        }
        return new Almacenado(guardado, nombreOriginal);
    }
 
    /** Comprueba los primeros bytes segun la extension declarada. */
    private void verificarFirma(MultipartFile file, String ext) {
        byte[] h = new byte[8];
        int n;
        try (InputStream in = file.getInputStream()) { n = in.read(h); } catch (IOException e) { throw ApiException.badRequest("No se pudo leer el archivo"); }
        boolean ok = switch (ext) {
            case "pdf" -> n >= 5 && h[0] == '%' && h[1] == 'P' && h[2] == 'D' && h[3] == 'F';
            case "zip", "xlsx", "docx" -> n >= 4 && h[0] == 'P' && h[1] == 'K';
            case "png" -> n >= 4 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            case "jpg", "jpeg" -> n >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8;
            case "webp" -> n >= 8 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F';
            default -> true; // csv: texto plano
        };
        if (!ok) throw ApiException.badRequest("El contenido del archivo no coincide con su extensión ." + ext);
    }
 
    // ---------------- Leer / borrar ----------------
 
    public Resource cargar(String subdir, String nombreGuardado) {
        if (nombreGuardado == null || nombreGuardado.contains("/") || nombreGuardado.contains("\\") || nombreGuardado.contains(".."))
            throw ApiException.badRequest("Ruta inválida"); // evita path traversal
        if (remoto) return bajar(subdir + "/" + nombreGuardado);
        Path base = raiz.resolve(subdir).normalize();
        Path destino = base.resolve(nombreGuardado).normalize();
        if (!destino.startsWith(base)) throw ApiException.badRequest("Ruta inválida");
        if (!Files.exists(destino)) throw ApiException.notFound("Archivo no encontrado");
        return new FileSystemResource(destino);
    }
 
    public void borrar(String subdir, String nombreGuardado) {
        if (nombreGuardado == null || nombreGuardado.contains("/") || nombreGuardado.contains("\\") || nombreGuardado.contains("..")) return;
        try {
            if (remoto) {
                enviar(HttpRequest.newBuilder(URI.create(urlBase + "/object/" + bucket + "/" + subdir + "/" + nombreGuardado)).DELETE());
            } else {
                Path base = raiz.resolve(subdir).normalize();
                Path destino = base.resolve(nombreGuardado).normalize();
                if (destino.startsWith(base)) Files.deleteIfExists(destino);
            }
        } catch (IOException ignored) {
            // limpieza best-effort
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
 
    // ---------------- Supabase Storage (API REST) ----------------
 
    private HttpResponse<byte[]> enviar(HttpRequest.Builder b) throws IOException, InterruptedException {
        b.header("apikey", clave).timeout(Duration.ofSeconds(30));
        // Las claves antiguas (service_role) son JWT y van tambien como Bearer; las nuevas "sb_secret_..." solo van en apikey
        if (clave.startsWith("eyJ")) b.header("Authorization", "Bearer " + clave);
        return http.send(b.build(), HttpResponse.BodyHandlers.ofByteArray());
    }
 
    private void crearBucketSiNoExiste() {
        try {
            String json = "{\"id\":\"" + bucket + "\",\"name\":\"" + bucket + "\",\"public\":false}";
            enviar(HttpRequest.newBuilder(URI.create(urlBase + "/bucket")).header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json)));
        } catch (IOException ignored) {
            // si ya existe o no hay red en el arranque, se continua; los errores reales saldran al subir
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
 
    private void subir(String ruta, byte[] datos, String tipo) throws IOException {
        try {
            HttpResponse<byte[]> r = enviar(HttpRequest.newBuilder(URI.create(urlBase + "/object/" + bucket + "/" + ruta))
                    .header("Content-Type", tipo).header("x-upsert", "true").POST(HttpRequest.BodyPublishers.ofByteArray(datos)));
            if (r.statusCode() / 100 != 2) throw new IOException("Supabase Storage respondió " + r.statusCode());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException("Subida interrumpida", e);
        }
    }
 
    private Resource bajar(String ruta) {
        try {
            HttpResponse<byte[]> r = enviar(HttpRequest.newBuilder(URI.create(urlBase + "/object/" + bucket + "/" + ruta)).GET());
            if (r.statusCode() != 200) throw ApiException.notFound("Archivo no encontrado");
            return new ByteArrayResource(r.body());
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo leer el archivo");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo leer el archivo");
        }
    }
 
    private String mime(String ext) {
        return switch (ext) {
            case "pdf" -> "application/pdf";
            case "zip" -> "application/zip";
            case "png" -> "image/png";
            case "jpg", "jpeg" -> "image/jpeg";
            case "webp" -> "image/webp";
            case "csv" -> "text/csv";
            default -> "application/octet-stream";
        };
    }
}
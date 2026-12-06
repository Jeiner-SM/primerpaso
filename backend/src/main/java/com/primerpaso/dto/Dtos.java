package com.primerpaso.dto;

import com.primerpaso.enums.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/** Todos los DTO de la API agrupados como records. Las validaciones se ejecutan con @Valid en los controladores. */
public final class Dtos {
    private Dtos() {}

    // ---------- Auth / cuenta ----------
    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record CambiarPasswordRequest(@NotBlank String actual, @NotBlank @Size(min = 8, max = 72) String nueva) {}
    public record HabilidadDto(@NotBlank @Size(max = 60) String nombre, @Min(1) @Max(100) int nivel) {}

    public record RegistroEstudianteRequest(
            @NotBlank @Size(max = 120) String nombres,
            @NotBlank @Size(max = 120) String apellidos,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres") String password,
            @Past LocalDate fechaNacimiento,
            @Size(max = 150) String carrera,
            @NotEmpty(message = "Elige al menos un área de interés") Set<@NotBlank String> areasInteres,
            @Valid Set<HabilidadDto> habilidades) {}

    public record RegistroEmpresaRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotBlank @Size(max = 200) String razonSocial,
            @NotBlank @Pattern(regexp = "\\d{11}", message = "El RUC debe tener 11 dígitos") String ruc,
            @NotBlank @Size(max = 100) String sector,
            @Size(max = 2000) String descripcion,
            @Size(max = 200) String sitioWeb,
            @Size(max = 100) String ciudad,
            @NotBlank @Size(max = 120) String nombreContacto) {}

    public record AuthResponse(String token, Long id, String email, String nombre, String rol) {}

    // ---------- Retos ----------
    public record RetoRequest(
            @NotBlank @Size(max = 200) String titulo,
            @NotBlank @Size(max = 4000) String descripcion,
            @NotBlank @Size(max = 80) String categoria,
            @NotNull Dificultad dificultad,
            @NotNull @FutureOrPresent LocalDate fechaLimite,
            @Size(max = 1000) String entregable,
            @Size(max = 1000) String criterios,
            @Size(max = 300) String habilidades,
            @Min(1) @Max(200) Integer duracionHoras,
            boolean ofreceCertificado,
            boolean ofreceEntrevista,
            boolean publicar) {}

    public record RetoDto(Long id, String titulo, String descripcion, String categoria, Dificultad dificultad,
                          LocalDate fechaLimite, EstadoReto estado, boolean vencido, Long empresaId,
                          String empresaNombre, String empresaSector, String empresaLogoUrl, boolean empresaVerificada,
                          String adjuntoNombre, Boolean yaPostulado, Long numPostulaciones, Boolean guardado,
                          String entregable, String criterios, List<String> habilidades, Integer duracionHoras,
                          boolean ofreceCertificado, boolean ofreceEntrevista, boolean destacado) {}

    // ---------- Entrevistas / certificados ----------
    public record EntrevistaRequest(@NotNull @Future LocalDateTime fechaHora, @NotNull Modalidad modalidad,
                                    @NotBlank @Size(max = 300) String lugarOEnlace, @Size(max = 1000) String mensaje) {}
    public record RespuestaEntrevistaRequest(@NotNull Boolean acepta, @Size(max = 500) String nota) {}

    public record EntrevistaDto(Long id, Long postulacionId, Long retoId, String retoTitulo, String empresaNombre,
                                String candidato, String codigoAnonimo, LocalDateTime fechaHora, Modalidad modalidad,
                                String lugarOEnlace, String mensaje, EstadoEntrevista estado, String respuesta,
                                LocalDateTime creadaEn) {}

    public record CertificadoDto(String codigo, String estudiante, String retoTitulo, String categoria,
                                 String empresaNombre, String empresaLogoUrl, boolean empresaVerificada,
                                 Integer puntaje, LocalDateTime emitidoEn) {}

    // ---------- Postulaciones ----------
    public record PostulacionDto(Long id, Long retoId, String retoTitulo, String empresaNombre, EstadoPostulacion estado,
                                 String feedback, String comentario, String archivoNombre, LocalDateTime enviadoEn,
                                 LocalDateTime evaluadoEn, Integer puntaje, Integer calidad, Integer creatividad,
                                 Integer claridad, String certificadoCodigo, EntrevistaDto entrevista) {}

    /** Datos del candidato que se revelan SOLO despues de aprobar la solucion (nunca la edad). */
    public record CandidatoDto(String nombre, String email, String carrera, String ciudad) {}

    /** Vista de la empresa: codigo anonimo + entregable. Sin datos personales mientras no este aprobada. */
    public record PostulacionAnonimaDto(Long id, Long retoId, String retoTitulo, String codigoAnonimo,
                                        EstadoPostulacion estado, String comentario, String archivoNombre,
                                        String feedback, LocalDateTime enviadoEn, LocalDateTime evaluadoEn,
                                        Integer calidad, Integer creatividad, Integer claridad, Integer puntaje,
                                        CandidatoDto candidato, String certificadoCodigo, EntrevistaDto entrevista) {}

    public record EvaluacionRequest(@NotNull EstadoPostulacion estado,
                                    @NotBlank @Size(max = 2000) String feedback,
                                    @NotNull @Min(1) @Max(5) Integer calidad,
                                    @NotNull @Min(1) @Max(5) Integer creatividad,
                                    @NotNull @Min(1) @Max(5) Integer claridad) {}

    // ---------- Logros e insignias ----------
    public record LogroDto(Long id, String nombre, String descripcion, String iconoKey, String color, String imagenUrl,
                           String categoria, Integer umbral, boolean activo, long totalOtorgados) {}
    public record LogroRequest(@NotBlank @Size(max = 80) String nombre, @Size(max = 300) String descripcion,
                               @NotBlank @Size(max = 30) String iconoKey,
                               @NotBlank @Pattern(regexp = "#[0-9a-fA-F]{6}", message = "El color debe ser #RRGGBB") String color,
                               @Size(max = 80) String categoria, @NotNull @Min(1) @Max(100) Integer umbral, boolean activo) {}
    public record LogroProgresoDto(LogroDto logro, long actual, boolean obtenido, LocalDateTime obtenidoEn) {}
    public record InsigniaDto(Long id, String titulo, String empresaNombre, String categoria, LocalDateTime obtenidaEn) {}
    public record InsigniaOtorgadaDto(String origen, String titulo, String detalle, String estudiante, LocalDateTime fecha) {}

    // ---------- Perfiles ----------
    public record PerfilEstudianteDto(String nombres, String apellidos, String email, LocalDate fechaNacimiento,
                                      String carrera, String descripcion, String ciudad, String linkedin, String portafolio,
                                      boolean perfilPublico, String slug, Set<String> areasInteres,
                                      List<HabilidadDto> habilidades, List<InsigniaDto> insignias,
                                      List<LogroProgresoDto> logros, List<CertificadoDto> certificados,
                                      long retosAprobados, long totalPostulaciones, Double promedioPuntaje) {}

    public record PerfilEstudianteUpdate(
            @NotBlank @Size(max = 120) String nombres,
            @NotBlank @Size(max = 120) String apellidos,
            @Size(max = 150) String carrera,
            @Size(max = 600) String descripcion,
            @Size(max = 100) String ciudad,
            @Size(max = 200) String linkedin,
            @Size(max = 200) String portafolio,
            boolean perfilPublico,
            @NotEmpty Set<@NotBlank String> areasInteres,
            @Valid Set<HabilidadDto> habilidades) {}

    public record PerfilPublicoDto(String nombre, String carrera, String descripcion, String ciudad, String linkedin,
                                   String portafolio, Set<String> areasInteres, List<HabilidadDto> habilidades,
                                   List<InsigniaDto> insignias, List<LogroDto> logros, List<CertificadoDto> certificados) {}

    public record PerfilEmpresaDto(String email, String razonSocial, String ruc, String sector, String descripcion,
                                   String sitioWeb, String ciudad, String nombreContacto, String logoUrl, boolean verificada) {}
    public record PerfilEmpresaUpdate(@NotBlank @Size(max = 200) String razonSocial,
                                      @NotBlank @Size(max = 100) String sector,
                                      @Size(max = 2000) String descripcion,
                                      @Size(max = 200) String sitioWeb,
                                      @Size(max = 100) String ciudad,
                                      @NotBlank @Size(max = 120) String nombreContacto) {}

    // ---------- Notificaciones ----------
    public record NotificacionDto(Long id, String tipo, String titulo, String mensaje, String enlace, boolean leida,
                                  LocalDateTime creadaEn) {}

    // ---------- Resumenes / estadisticas ----------
    public record EstudianteResumen(long retosDisponibles, long enviadas, long aprobadas, long certificados,
                                    long logrosObtenidos, long entrevistasPendientes, long guardados,
                                    Double promedioPuntaje, LogroProgresoDto proximoLogro, List<RetoDto> proximosCierres,
                                    List<RetoDto> recomendados) {}

    public record EmpresaStats(long retosPublicados, long retosBorrador, long retosCerrados, long totalPostulaciones,
                               long pendientes, long preseleccionadas, long aprobadas, long rechazadas,
                               long certificadosEmitidos, long entrevistasPendientes, Double puntajePromedio) {}

    public record CandidatoResumen(Long postulacionId, Long retoId, String retoTitulo, String codigoAnonimo,
                                   CandidatoDto candidato, Integer puntaje, String certificadoCodigo,
                                   EstadoEntrevista entrevistaEstado, LocalDateTime evaluadoEn) {}

    public record ActividadReciente(Long postulacionId, Long retoId, String retoTitulo, String codigoAnonimo,
                                    EstadoPostulacion estado, LocalDateTime enviadoEn) {}

    public record ParDto(String etiqueta, long valor) {}

    public record AdminStats(long totalEmpresas, long empresasVerificadas, long totalEstudiantes, long retosActivos,
                             long totalRetos, long totalPostulaciones, long postulacionesEnviadas, long aprobadas,
                             long rechazadas, long insigniasOtorgadas, long logrosOtorgados, long certificadosEmitidos,
                             long usuariosBloqueados, long mensajesPendientes) {}

    public record UsuarioAdminDto(Long id, String email, String nombre, String rol, boolean bloqueado,
                                  LocalDateTime creadoEn, LocalDateTime ultimoAcceso) {}

    public record AdminResumen(AdminStats stats, List<UsuarioAdminDto> ultimosUsuarios, List<ParDto> retosPorCategoria,
                               List<ParDto> topEmpresas) {}

    public record EmpresaAdminDto(Long id, Long usuarioId, String razonSocial, String ruc, String sector, String email,
                                  boolean verificada, boolean bloqueada, long retos, LocalDateTime creadoEn) {}

    public record MensajeDto(Long id, String nombre, String email, String asunto, String mensaje, boolean atendido,
                             LocalDateTime creadaEn) {}
    public record AuditoriaDto(Long id, String actor, String accion, String detalle, LocalDateTime creadaEn) {}

    // ---------- Publico ----------
    public record ContactoRequest(@NotBlank @Size(max = 120) String nombre, @NotBlank @Email @Size(max = 150) String email,
                                  @NotBlank @Size(max = 200) String asunto, @NotBlank @Size(max = 2000) String mensaje) {}
    public record PublicStats(long empresas, long estudiantes, long retosActivos, long insignias, long certificados) {}
    public record EmpresaPublicaDto(String nombre, String sector, String logoUrl, boolean verificada) {}
}

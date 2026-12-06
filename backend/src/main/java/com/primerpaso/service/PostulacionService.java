package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.*;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.enums.EstadoReto;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PostulacionService {
    private final PostulacionRepository postulaciones;
    private final RetoRepository retos;
    private final UsuarioRepository usuarios;
    private final InsigniaRepository insignias;
    private final CertificadoRepository certificados;
    private final PerfilEstudianteRepository perfilesEst;
    private final EntrevistaRepository entrevistas;
    private final FileStorageService storage;
    private final NotificacionService notificaciones;
    private final LogroService logros;
    private final DtoMapper mapper;

    // ---------------- Estudiante ----------------

    @Transactional
    public PostulacionDto enviar(Long retoId, Long userId, MultipartFile archivo, String comentario) {
        Reto reto = retos.findById(retoId).orElseThrow(() -> ApiException.notFound("Reto no encontrado"));
        if (reto.getEstado() != EstadoReto.PUBLICADO) throw ApiException.badRequest("Este reto no está disponible");
        if (reto.getFechaLimite().isBefore(LocalDate.now())) throw ApiException.badRequest("La convocatoria de este reto ya cerró");
        if (postulaciones.existsByRetoIdAndEstudianteId(retoId, userId)) throw ApiException.conflict("Ya enviaste una solución a este reto");

        Usuario estudiante = usuarios.findById(userId).orElseThrow(() -> ApiException.notFound("Usuario no encontrado"));
        var guardado = storage.guardar(archivo, "soluciones", FileStorageService.ENTREGABLE_EXT, FileStorageService.MAX_ENTREGABLE);

        Postulacion p = new Postulacion();
        p.setReto(reto);
        p.setEstudiante(estudiante);
        p.setCodigoAnonimo("CAND-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        p.setArchivo(guardado.nombreGuardado());
        p.setArchivoNombre(guardado.nombreOriginal());
        p.setComentario(comentario == null || comentario.isBlank() ? null : comentario.trim());
        try {
            postulaciones.saveAndFlush(p);
        } catch (DataIntegrityViolationException e) {
            storage.borrar("soluciones", guardado.nombreGuardado());
            throw ApiException.conflict("Ya enviaste una solución a este reto");
        }
        notificaciones.crear(reto.getEmpresa().getUsuario(), "SOLUCION", "Nueva solución recibida",
                "El candidato " + p.getCodigoAnonimo() + " envió una solución a «" + reto.getTitulo() + "».", "/empresa/retos/" + reto.getId() + "/soluciones");
        return aDto(p);
    }

    @Transactional(readOnly = true)
    public List<PostulacionDto> misPostulaciones(Long userId) {
        return postulaciones.findByEstudianteIdOrderByEnviadoEnDesc(userId).stream().map(this::aDto).toList();
    }

    @Transactional(readOnly = true)
    public Optional<PostulacionDto> miPostulacionAReto(Long retoId, Long userId) {
        return postulaciones.findByRetoIdAndEstudianteId(retoId, userId).map(this::aDto);
    }

    private PostulacionDto aDto(Postulacion p) {
        String cert = certificados.findByPostulacionId(p.getId()).map(Certificado::getCodigo).orElse(null);
        EntrevistaDto ent = entrevistas.findFirstByPostulacionIdOrderByCreadaEnDesc(p.getId()).map(e -> mapper.entrevista(e, false, null)).orElse(null);
        return new PostulacionDto(p.getId(), p.getReto().getId(), p.getReto().getTitulo(), p.getReto().getEmpresa().getRazonSocial(),
                p.getEstado(), p.getFeedback(), p.getComentario(), p.getArchivoNombre(), p.getEnviadoEn(), p.getEvaluadoEn(),
                p.getPuntaje(), p.getCalidad(), p.getCreatividad(), p.getClaridad(), cert, ent);
    }

    // ---------------- Empresa (a ciegas) ----------------

    @Transactional(readOnly = true)
    public List<PostulacionAnonimaDto> anonimasDeReto(Long retoId, Long empresaUserId) {
        Reto reto = retoDeEmpresa(retoId, empresaUserId);
        return postulaciones.findByRetoIdOrderByEnviadoEnAsc(reto.getId()).stream().map(this::aAnonima).toList();
    }

    /** Solo cuando la solucion esta APROBADA se revelan nombre, correo y carrera; la edad nunca se expone. */
    PostulacionAnonimaDto aAnonima(Postulacion p) {
        boolean revelar = p.getEstado() == EstadoPostulacion.APROBADA;
        CandidatoDto cand = null;
        if (revelar) {
            Usuario u = p.getEstudiante();
            var perfil = perfilesEst.findByUsuarioId(u.getId());
            cand = new CandidatoDto(u.getNombreCompleto(), u.getEmail(),
                    perfil.map(PerfilEstudiante::getCarrera).orElse(null), perfil.map(PerfilEstudiante::getCiudad).orElse(null));
        }
        String cert = certificados.findByPostulacionId(p.getId()).map(Certificado::getCodigo).orElse(null);
        EntrevistaDto ent = entrevistas.findFirstByPostulacionIdOrderByCreadaEnDesc(p.getId()).map(e -> mapper.entrevista(e, true, p.getCodigoAnonimo())).orElse(null);
        return new PostulacionAnonimaDto(p.getId(), p.getReto().getId(), p.getReto().getTitulo(), p.getCodigoAnonimo(), p.getEstado(),
                p.getComentario(), p.getArchivoNombre(), p.getFeedback(), p.getEnviadoEn(), p.getEvaluadoEn(), p.getCalidad(),
                p.getCreatividad(), p.getClaridad(), p.getPuntaje(), cand, cert, ent);
    }

    @Transactional
    public PostulacionAnonimaDto evaluar(Long postulacionId, Long empresaUserId, EvaluacionRequest req) {
        Postulacion p = postulaciones.findById(postulacionId).orElseThrow(() -> ApiException.notFound("Solución no encontrada"));
        retoDeEmpresa(p.getReto().getId(), empresaUserId);
        if (req.estado() == EstadoPostulacion.ENVIADA) throw ApiException.badRequest("Elige Aprobar, Preseleccionar o Rechazar");
        if (p.getEstado() == EstadoPostulacion.APROBADA || p.getEstado() == EstadoPostulacion.RECHAZADA)
            throw ApiException.conflict("Esta solución ya fue evaluada");

        p.setEstado(req.estado());
        p.setFeedback(req.feedback().trim());
        p.setCalidad(req.calidad());
        p.setCreatividad(req.creatividad());
        p.setClaridad(req.claridad());
        p.setPuntaje((int) Math.round((req.calidad() + req.creatividad() + req.claridad()) / 3.0 * 20));
        p.setEvaluadoEn(LocalDateTime.now());
        postulaciones.save(p);

        String titulo = switch (req.estado()) {
            case APROBADA -> "¡Tu solución fue aprobada!";
            case PRESELECCIONADA -> "Quedaste preseleccionado";
            default -> "Tu solución fue evaluada";
        };
        notificaciones.crear(p.getEstudiante(), "EVALUACION", titulo,
                p.getReto().getEmpresa().getRazonSocial() + " evaluó «" + p.getReto().getTitulo() + "» con " + p.getPuntaje() + "/100.",
                "/estudiante/retos/" + p.getReto().getId());

        // Al aprobar: insignia del reto + posible desbloqueo de logros de plataforma
        if (req.estado() == EstadoPostulacion.APROBADA) {
            if (!insignias.existsByEstudianteIdAndRetoId(p.getEstudiante().getId(), p.getReto().getId())) {
                Insignia i = new Insignia();
                i.setEstudiante(p.getEstudiante());
                i.setReto(p.getReto());
                i.setTitulo(p.getReto().getTitulo());
                i.setEmpresaNombre(p.getReto().getEmpresa().getRazonSocial());
                insignias.save(i);
            }
            logros.evaluar(p.getEstudiante());
        }
        return aAnonima(p);
    }

    // ---------------- Descarga de la solucion ----------------

    @Transactional(readOnly = true)
    public FileStorageService.Descarga descargarSolucion(Long postulacionId, Long userId, boolean esEmpresa) {
        Postulacion p = postulaciones.findById(postulacionId).orElseThrow(() -> ApiException.notFound("Solución no encontrada"));
        boolean permitido = esEmpresa
                ? p.getReto().getEmpresa().getUsuario().getId().equals(userId)
                : p.getEstudiante().getId().equals(userId);
        if (!permitido) throw ApiException.forbidden("No puedes acceder a este archivo");
        String nombre = esEmpresa ? p.getCodigoAnonimo() + extension(p.getArchivo()) : p.getArchivoNombre();
        return new FileStorageService.Descarga(storage.cargar("soluciones", p.getArchivo()), nombre);
    }

    private String extension(String archivo) {
        int i = archivo.lastIndexOf('.');
        return i < 0 ? "" : archivo.substring(i);
    }

    private Reto retoDeEmpresa(Long retoId, Long empresaUserId) {
        Reto r = retos.findById(retoId).orElseThrow(() -> ApiException.notFound("Reto no encontrado"));
        if (!r.getEmpresa().getUsuario().getId().equals(empresaUserId)) throw ApiException.forbidden("Este reto no pertenece a tu empresa");
        return r;
    }
}

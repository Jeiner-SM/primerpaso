package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.Entrevista;
import com.primerpaso.entity.PerfilEmpresa;
import com.primerpaso.entity.Postulacion;
import com.primerpaso.enums.EstadoEntrevista;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.EntrevistaRepository;
import com.primerpaso.repository.PerfilEmpresaRepository;
import com.primerpaso.repository.PostulacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

/** Fast-Track: la empresa propone una entrevista a un candidato aprobado; el estudiante confirma o declina. */
@Service
@RequiredArgsConstructor
public class EntrevistaService {
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("d 'de' MMMM, HH:mm", new Locale("es", "PE"));
    private final EntrevistaRepository entrevistas;
    private final PostulacionRepository postulaciones;
    private final PerfilEmpresaRepository empresas;
    private final NotificacionService notificaciones;
    private final DtoMapper mapper;

    @Transactional
    public EntrevistaDto proponer(Long postulacionId, Long empresaUserId, EntrevistaRequest req) {
        Postulacion p = postulaciones.findById(postulacionId).orElseThrow(() -> ApiException.notFound("Solución no encontrada"));
        PerfilEmpresa emp = p.getReto().getEmpresa();
        if (!emp.getUsuario().getId().equals(empresaUserId)) throw ApiException.forbidden("Este reto no pertenece a tu empresa");
        if (p.getEstado() != EstadoPostulacion.APROBADA) throw ApiException.badRequest("Solo puedes entrevistar a candidatos con solución aprobada");
        var vigente = entrevistas.findFirstByPostulacionIdOrderByCreadaEnDesc(postulacionId);
        if (vigente.isPresent() && (vigente.get().getEstado() == EstadoEntrevista.PROPUESTA || vigente.get().getEstado() == EstadoEntrevista.CONFIRMADA))
            throw ApiException.conflict("Ya existe una entrevista activa con este candidato");

        Entrevista e = new Entrevista();
        e.setPostulacion(p);
        e.setEmpresa(emp);
        e.setEstudiante(p.getEstudiante());
        e.setFechaHora(req.fechaHora());
        e.setModalidad(req.modalidad());
        e.setLugarOEnlace(req.lugarOEnlace().trim());
        e.setMensaje(req.mensaje());
        entrevistas.save(e);
        notificaciones.crear(p.getEstudiante(), "ENTREVISTA", "Te invitaron a una entrevista",
                emp.getRazonSocial() + " te propone una entrevista el " + req.fechaHora().format(FMT) + ".", "/estudiante/entrevistas");
        return mapper.entrevista(e, true, p.getCodigoAnonimo());
    }

    @Transactional(readOnly = true)
    public List<EntrevistaDto> deEmpresa(Long userId) {
        PerfilEmpresa emp = empresas.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Empresa no encontrada"));
        return entrevistas.findByEmpresaIdOrderByFechaHoraAsc(emp.getId()).stream()
                .map(e -> mapper.entrevista(e, true, e.getPostulacion().getCodigoAnonimo())).toList();
    }

    @Transactional(readOnly = true)
    public List<EntrevistaDto> deEstudiante(Long userId) {
        return entrevistas.findByEstudianteIdOrderByFechaHoraAsc(userId).stream().map(e -> mapper.entrevista(e, false, null)).toList();
    }

    @Transactional
    public EntrevistaDto responder(Long id, Long estudianteId, RespuestaEntrevistaRequest req) {
        Entrevista e = buscar(id);
        if (!e.getEstudiante().getId().equals(estudianteId)) throw ApiException.forbidden("Esta entrevista no es tuya");
        if (e.getEstado() != EstadoEntrevista.PROPUESTA) throw ApiException.conflict("Esta entrevista ya fue respondida");
        e.setEstado(req.acepta() ? EstadoEntrevista.CONFIRMADA : EstadoEntrevista.DECLINADA);
        e.setRespuesta(req.nota());
        entrevistas.save(e);
        notificaciones.crear(e.getEmpresa().getUsuario(), "ENTREVISTA", req.acepta() ? "Entrevista confirmada" : "Entrevista declinada",
                "El candidato " + e.getPostulacion().getCodigoAnonimo() + (req.acepta() ? " confirmó" : " declinó") + " la entrevista.", "/empresa/entrevistas");
        return mapper.entrevista(e, false, null);
    }

    @Transactional
    public EntrevistaDto cancelar(Long id, Long empresaUserId) {
        Entrevista e = deEmpresaDuena(id, empresaUserId);
        if (e.getEstado() == EstadoEntrevista.REALIZADA || e.getEstado() == EstadoEntrevista.CANCELADA)
            throw ApiException.conflict("La entrevista ya no se puede cancelar");
        e.setEstado(EstadoEntrevista.CANCELADA);
        entrevistas.save(e);
        notificaciones.crear(e.getEstudiante(), "ENTREVISTA", "Entrevista cancelada",
                e.getEmpresa().getRazonSocial() + " canceló la entrevista propuesta.", "/estudiante/entrevistas");
        return mapper.entrevista(e, true, e.getPostulacion().getCodigoAnonimo());
    }

    @Transactional
    public EntrevistaDto marcarRealizada(Long id, Long empresaUserId) {
        Entrevista e = deEmpresaDuena(id, empresaUserId);
        if (e.getEstado() != EstadoEntrevista.CONFIRMADA) throw ApiException.badRequest("Solo se marcan como realizadas las entrevistas confirmadas");
        e.setEstado(EstadoEntrevista.REALIZADA);
        return mapper.entrevista(entrevistas.save(e), true, e.getPostulacion().getCodigoAnonimo());
    }

    private Entrevista buscar(Long id) { return entrevistas.findById(id).orElseThrow(() -> ApiException.notFound("Entrevista no encontrada")); }

    private Entrevista deEmpresaDuena(Long id, Long empresaUserId) {
        Entrevista e = buscar(id);
        if (!e.getEmpresa().getUsuario().getId().equals(empresaUserId)) throw ApiException.forbidden("Esta entrevista no es de tu empresa");
        return e;
    }
}

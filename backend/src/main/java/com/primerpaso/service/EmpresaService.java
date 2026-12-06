package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.PerfilEmpresa;
import com.primerpaso.entity.PerfilEstudiante;
import com.primerpaso.entity.Postulacion;
import com.primerpaso.enums.EstadoEntrevista;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.enums.EstadoReto;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

/** Metricas y vistas agregadas del panel de empresa. */
@Service
@RequiredArgsConstructor
public class EmpresaService {
    private final PerfilEmpresaRepository empresas;
    private final RetoRepository retos;
    private final PostulacionRepository postulaciones;
    private final CertificadoRepository certificados;
    private final EntrevistaRepository entrevistas;
    private final PerfilEstudianteRepository perfilesEst;

    @Transactional(readOnly = true)
    public EmpresaStats estadisticas(Long userId) {
        PerfilEmpresa e = empresa(userId);
        Long id = e.getId();
        Double promedio = postulaciones.findByRetoEmpresaId(id).stream().map(Postulacion::getPuntaje).filter(Objects::nonNull)
                .mapToInt(Integer::intValue).average().stream().boxed().findFirst().orElse(null);
        return new EmpresaStats(
                retos.countByEmpresaIdAndEstado(id, EstadoReto.PUBLICADO),
                retos.countByEmpresaIdAndEstado(id, EstadoReto.BORRADOR),
                retos.countByEmpresaIdAndEstado(id, EstadoReto.CERRADO),
                postulaciones.countByRetoEmpresaId(id),
                postulaciones.countByRetoEmpresaIdAndEstado(id, EstadoPostulacion.ENVIADA),
                postulaciones.countByRetoEmpresaIdAndEstado(id, EstadoPostulacion.PRESELECCIONADA),
                postulaciones.countByRetoEmpresaIdAndEstado(id, EstadoPostulacion.APROBADA),
                postulaciones.countByRetoEmpresaIdAndEstado(id, EstadoPostulacion.RECHAZADA),
                certificados.countByRetoEmpresaId(id),
                entrevistas.countByEmpresaIdAndEstado(id, EstadoEntrevista.PROPUESTA) + entrevistas.countByEmpresaIdAndEstado(id, EstadoEntrevista.CONFIRMADA),
                promedio);
    }

    @Transactional(readOnly = true)
    public List<ActividadReciente> actividad(Long userId) {
        PerfilEmpresa e = empresa(userId);
        return postulaciones.findTop8ByRetoEmpresaIdOrderByEnviadoEnDesc(e.getId()).stream()
                .map(p -> new ActividadReciente(p.getId(), p.getReto().getId(), p.getReto().getTitulo(), p.getCodigoAnonimo(), p.getEstado(), p.getEnviadoEn())).toList();
    }

    /** "Banco de talento": candidatos aprobados en retos de esta empresa (identidad revelada tras aprobar). */
    @Transactional(readOnly = true)
    public List<CandidatoResumen> candidatos(Long userId) {
        PerfilEmpresa e = empresa(userId);
        return postulaciones.findByRetoEmpresaIdAndEstadoOrderByEvaluadoEnDesc(e.getId(), EstadoPostulacion.APROBADA).stream().map(p -> {
            var u = p.getEstudiante();
            var perfil = perfilesEst.findByUsuarioId(u.getId());
            var cand = new CandidatoDto(u.getNombreCompleto(), u.getEmail(), perfil.map(PerfilEstudiante::getCarrera).orElse(null), perfil.map(PerfilEstudiante::getCiudad).orElse(null));
            String cert = certificados.findByPostulacionId(p.getId()).map(c -> c.getCodigo()).orElse(null);
            EstadoEntrevista est = entrevistas.findFirstByPostulacionIdOrderByCreadaEnDesc(p.getId()).map(x -> x.getEstado()).orElse(null);
            return new CandidatoResumen(p.getId(), p.getReto().getId(), p.getReto().getTitulo(), p.getCodigoAnonimo(), cand, p.getPuntaje(), cert, est, p.getEvaluadoEn());
        }).toList();
    }

    private PerfilEmpresa empresa(Long userId) {
        return empresas.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Perfil de empresa no encontrado"));
    }
}

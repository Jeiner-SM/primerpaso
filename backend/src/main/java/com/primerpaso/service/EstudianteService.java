package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.Postulacion;
import com.primerpaso.enums.EstadoEntrevista;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** Resumen del dashboard del estudiante. */
@Service
@RequiredArgsConstructor
public class EstudianteService {
    private final RetoService retoService;
    private final LogroService logroService;
    private final PostulacionRepository postulaciones;
    private final CertificadoRepository certificados;
    private final LogroObtenidoRepository obtenidos;
    private final EntrevistaRepository entrevistas;
    private final RetoGuardadoRepository guardados;
    private final PerfilEstudianteRepository perfiles;

    @Transactional(readOnly = true)
    public EstudianteResumen resumen(Long userId) {
        List<RetoDto> disponibles = retoService.listarParaEstudiante(userId, null, null, null);
        List<RetoDto> libres = disponibles.stream().filter(r -> !Boolean.TRUE.equals(r.yaPostulado())).toList();
        Set<String> areas = perfiles.findByUsuarioId(userId).map(p -> p.getAreasInteres()).orElse(Set.of());

        Double promedio = postulaciones.findByEstudianteIdOrderByEnviadoEnDesc(userId).stream().map(Postulacion::getPuntaje)
                .filter(Objects::nonNull).mapToInt(Integer::intValue).average().stream().boxed().findFirst().orElse(null);

        LogroProgresoDto proximo = logroService.progreso(userId).stream().filter(l -> !l.obtenido())
                .min(Comparator.comparingLong(l -> l.logro().umbral() - l.actual())).orElse(null);

        return new EstudianteResumen(
                disponibles.size(),
                postulaciones.countByEstudianteId(userId),
                postulaciones.countByEstudianteIdAndEstado(userId, EstadoPostulacion.APROBADA),
                certificados.findByEstudianteIdOrderByEmitidoEnDesc(userId).size(),
                obtenidos.findByEstudianteIdOrderByObtenidoEnDesc(userId).size(),
                entrevistas.countByEstudianteIdAndEstado(userId, EstadoEntrevista.PROPUESTA) + entrevistas.countByEstudianteIdAndEstado(userId, EstadoEntrevista.CONFIRMADA),
                guardados.findByUsuarioIdOrderByCreadoEnDesc(userId).size(),
                promedio, proximo,
                libres.stream().limit(3).toList(),
                libres.stream().filter(r -> areas.contains(r.categoria())).limit(3).toList());
    }
}

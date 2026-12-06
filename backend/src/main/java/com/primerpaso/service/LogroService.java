package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.Logro;
import com.primerpaso.entity.LogroObtenido;
import com.primerpaso.entity.Usuario;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Logica de logros: el admin define umbrales; al aprobar un reto se evaluan y desbloquean automaticamente. */
@Service
@RequiredArgsConstructor
public class LogroService {
    private final LogroRepository logros;
    private final LogroObtenidoRepository obtenidos;
    private final PostulacionRepository postulaciones;
    private final NotificacionService notificaciones;
    private final FileStorageService storage;
    private final DtoMapper mapper;

    /** Revisa todos los logros activos y otorga los que el estudiante ya cumple. */
    @Transactional
    public void evaluar(Usuario est) {
        for (Logro l : logros.findByActivoTrueOrderByUmbralAsc()) {
            if (obtenidos.existsByEstudianteIdAndLogroId(est.getId(), l.getId())) continue;
            if (contar(est.getId(), l) >= l.getUmbral()) {
                LogroObtenido o = new LogroObtenido();
                o.setEstudiante(est);
                o.setLogro(l);
                obtenidos.save(o);
                notificaciones.crear(est, "LOGRO", "¡Desbloqueaste un logro!", l.getNombre() + ": " + (l.getDescripcion() == null ? "" : l.getDescripcion()), "/estudiante/perfil");
            }
        }
    }

    private long contar(Long estudianteId, Logro l) {
        return l.getCategoria() == null || l.getCategoria().isBlank()
                ? postulaciones.countByEstudianteIdAndEstado(estudianteId, EstadoPostulacion.APROBADA)
                : postulaciones.countByEstudianteIdAndEstadoAndRetoCategoriaIgnoreCase(estudianteId, EstadoPostulacion.APROBADA, l.getCategoria());
    }

    /** Progreso del estudiante en cada logro activo. */
    @Transactional(readOnly = true)
    public List<LogroProgresoDto> progreso(Long estudianteId) {
        Map<Long, LogroObtenido> mios = obtenidos.findByEstudianteIdOrderByObtenidoEnDesc(estudianteId).stream()
                .collect(Collectors.toMap(o -> o.getLogro().getId(), Function.identity()));
        return logros.findByActivoTrueOrderByUmbralAsc().stream().map(l -> {
            LogroObtenido o = mios.get(l.getId());
            long actual = o != null ? Math.max(contar(estudianteId, l), l.getUmbral()) : contar(estudianteId, l);
            return new LogroProgresoDto(mapper.logro(l, 0), actual, o != null, o == null ? null : o.getObtenidoEn());
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<LogroDto> publicos() {
        return logros.findByActivoTrueOrderByUmbralAsc().stream().map(l -> mapper.logro(l, 0)).toList();
    }

    // ---------------- Admin ----------------

    @Transactional(readOnly = true)
    public List<LogroDto> todos() {
        return logros.findAllByOrderByUmbralAsc().stream().map(l -> mapper.logro(l, obtenidos.countByLogroId(l.getId()))).toList();
    }

    @Transactional
    public LogroDto crear(LogroRequest r) {
        Logro l = new Logro();
        aplicar(l, r);
        return mapper.logro(logros.save(l), 0);
    }

    @Transactional
    public LogroDto actualizar(Long id, LogroRequest r) {
        Logro l = logros.findById(id).orElseThrow(() -> ApiException.notFound("Logro no encontrado"));
        aplicar(l, r);
        return mapper.logro(logros.save(l), obtenidos.countByLogroId(id));
    }

    @Transactional
    public LogroDto subirImagen(Long id, MultipartFile archivo) {
        Logro l = logros.findById(id).orElseThrow(() -> ApiException.notFound("Logro no encontrado"));
        var a = storage.guardar(archivo, "logos", FileStorageService.LOGO_EXT, FileStorageService.MAX_LOGO);
        storage.borrar("logos", l.getImagenArchivo());
        l.setImagenArchivo(a.nombreGuardado());
        return mapper.logro(logros.save(l), obtenidos.countByLogroId(id));
    }

    @Transactional
    public LogroDto quitarImagen(Long id) {
        Logro l = logros.findById(id).orElseThrow(() -> ApiException.notFound("Logro no encontrado"));
        storage.borrar("logos", l.getImagenArchivo());
        l.setImagenArchivo(null);
        return mapper.logro(logros.save(l), obtenidos.countByLogroId(id));
    }

    private void aplicar(Logro l, LogroRequest r) {
        l.setNombre(r.nombre().trim());
        l.setDescripcion(r.descripcion());
        l.setIconoKey(r.iconoKey());
        l.setColor(r.color());
        l.setCategoria(r.categoria() == null || r.categoria().isBlank() ? null : r.categoria().trim());
        l.setUmbral(r.umbral());
        l.setActivo(r.activo());
    }
}

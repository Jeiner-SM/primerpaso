package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.PerfilEmpresa;
import com.primerpaso.entity.Reto;
import com.primerpaso.entity.RetoGuardado;
import com.primerpaso.enums.Dificultad;
import com.primerpaso.enums.EstadoReto;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RetoService {
    private final RetoRepository retos;
    private final PerfilEmpresaRepository empresas;
    private final PostulacionRepository postulaciones;
    private final RetoGuardadoRepository guardados;
    private final UsuarioRepository usuarios;
    private final FileStorageService storage;
    private final DtoMapper mapper;

    // ---------------- Estudiante / publico ----------------

    @Transactional(readOnly = true)
    public List<RetoDto> listarParaEstudiante(Long userId, String categoria, Dificultad dificultad, String q) {
        String texto = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        Set<Long> favoritos = idsGuardados(userId);
        return retos.findByEstadoAndFechaLimiteGreaterThanEqualOrderByFechaLimiteAsc(EstadoReto.PUBLICADO, LocalDate.now())
                .stream()
                .filter(r -> categoria == null || categoria.isBlank() || r.getCategoria().equalsIgnoreCase(categoria))
                .filter(r -> dificultad == null || r.getDificultad() == dificultad)
                .filter(r -> texto.isEmpty() || r.getTitulo().toLowerCase(Locale.ROOT).contains(texto)
                        || r.getDescripcion().toLowerCase(Locale.ROOT).contains(texto)
                        || r.getEmpresa().getRazonSocial().toLowerCase(Locale.ROOT).contains(texto))
                .sorted(Comparator.comparing((Reto r) -> !Boolean.TRUE.equals(r.getDestacado())).thenComparing(Reto::getFechaLimite))
                .map(r -> mapper.reto(r, postulaciones.existsByRetoIdAndEstudianteId(r.getId(), userId), null, favoritos.contains(r.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public RetoDto detalleParaEstudiante(Long retoId, Long userId) {
        Reto r = buscar(retoId);
        if (r.getEstado() == EstadoReto.BORRADOR) throw ApiException.notFound("Reto no encontrado");
        return mapper.reto(r, postulaciones.existsByRetoIdAndEstudianteId(retoId, userId), null, guardados.existsByUsuarioIdAndRetoId(userId, retoId));
    }

    @Transactional(readOnly = true)
    public List<RetoDto> listarPublicos(int limite) {
        return retos.findByEstadoAndFechaLimiteGreaterThanEqualOrderByFechaLimiteAsc(EstadoReto.PUBLICADO, LocalDate.now())
                .stream()
                .sorted(Comparator.comparing((Reto r) -> !Boolean.TRUE.equals(r.getDestacado())).thenComparing(Reto::getFechaLimite))
                .limit(limite).map(r -> mapper.reto(r, null, null, null)).toList();
    }

    @Transactional
    public boolean alternarGuardado(Long retoId, Long userId) {
        Reto r = buscar(retoId);
        if (r.getEstado() == EstadoReto.BORRADOR) throw ApiException.notFound("Reto no encontrado");
        var existente = guardados.findByUsuarioIdAndRetoId(userId, retoId);
        if (existente.isPresent()) { guardados.delete(existente.get()); return false; }
        RetoGuardado g = new RetoGuardado();
        g.setUsuario(usuarios.getReferenceById(userId));
        g.setReto(r);
        guardados.save(g);
        return true;
    }

    @Transactional(readOnly = true)
    public List<RetoDto> retosGuardados(Long userId) {
        return guardados.findByUsuarioIdOrderByCreadoEnDesc(userId).stream().map(RetoGuardado::getReto)
                .filter(r -> r.getEstado() != EstadoReto.BORRADOR)
                .map(r -> mapper.reto(r, postulaciones.existsByRetoIdAndEstudianteId(r.getId(), userId), null, true)).toList();
    }

    private Set<Long> idsGuardados(Long userId) {
        return guardados.findByUsuarioIdOrderByCreadoEnDesc(userId).stream().map(g -> g.getReto().getId()).collect(Collectors.toCollection(HashSet::new));
    }

    // ---------------- Empresa ----------------

    @Transactional(readOnly = true)
    public List<RetoDto> listarDeEmpresa(Long userId) {
        PerfilEmpresa e = empresa(userId);
        return retos.findByEmpresaIdOrderByCreadoEnDesc(e.getId()).stream()
                .map(r -> mapper.reto(r, null, postulaciones.countByRetoId(r.getId()), null)).toList();
    }

    @Transactional(readOnly = true)
    public RetoDto detalleDeEmpresa(Long retoId, Long userId) {
        Reto r = propio(retoId, userId);
        return mapper.reto(r, null, postulaciones.countByRetoId(retoId), null);
    }

    @Transactional
    public RetoDto crear(Long userId, RetoRequest req, MultipartFile adjunto) {
        PerfilEmpresa e = empresa(userId);
        Reto r = new Reto();
        r.setEmpresa(e);
        aplicar(r, req);
        guardarAdjunto(r, adjunto);
        return mapper.reto(retos.save(r), null, 0L, null);
    }

    @Transactional
    public RetoDto actualizar(Long retoId, Long userId, RetoRequest req, MultipartFile adjunto) {
        Reto r = propio(retoId, userId);
        if (r.getEstado() == EstadoReto.CERRADO) throw ApiException.badRequest("Un reto cerrado no se puede editar");
        aplicar(r, req);
        guardarAdjunto(r, adjunto);
        return mapper.reto(retos.save(r), null, postulaciones.countByRetoId(retoId), null);
    }

    @Transactional
    public RetoDto publicar(Long retoId, Long userId) {
        Reto r = propio(retoId, userId);
        if (r.getFechaLimite().isBefore(LocalDate.now())) throw ApiException.badRequest("Actualiza la fecha límite antes de publicar");
        r.setEstado(EstadoReto.PUBLICADO);
        return mapper.reto(retos.save(r), null, postulaciones.countByRetoId(retoId), null);
    }

    @Transactional
    public RetoDto cerrar(Long retoId, Long userId) {
        Reto r = propio(retoId, userId);
        r.setEstado(EstadoReto.CERRADO);
        return mapper.reto(retos.save(r), null, postulaciones.countByRetoId(retoId), null);
    }

    @Transactional
    public void eliminar(Long retoId, Long userId) {
        Reto r = propio(retoId, userId);
        if (postulaciones.countByRetoId(retoId) > 0)
            throw ApiException.conflict("El reto ya tiene soluciones enviadas. Ciérralo en lugar de eliminarlo.");
        storage.borrar("retos", r.getAdjuntoArchivo());
        retos.delete(r);
    }

    // ---------------- Descarga del adjunto del caso ----------------

    @Transactional(readOnly = true)
    public FileStorageService.Descarga adjuntoParaEstudiante(Long retoId) {
        Reto r = buscar(retoId);
        if (r.getEstado() == EstadoReto.BORRADOR || r.getAdjuntoArchivo() == null) throw ApiException.notFound("Archivo no encontrado");
        return new FileStorageService.Descarga(storage.cargar("retos", r.getAdjuntoArchivo()), r.getAdjuntoNombre());
    }

    @Transactional(readOnly = true)
    public FileStorageService.Descarga adjuntoParaEmpresa(Long retoId, Long userId) {
        Reto r = propio(retoId, userId);
        if (r.getAdjuntoArchivo() == null) throw ApiException.notFound("El reto no tiene adjunto");
        return new FileStorageService.Descarga(storage.cargar("retos", r.getAdjuntoArchivo()), r.getAdjuntoNombre());
    }

    // ---------------- Utilidades ----------------

    private void aplicar(Reto r, RetoRequest req) {
        r.setTitulo(req.titulo().trim());
        r.setDescripcion(req.descripcion().trim());
        r.setCategoria(req.categoria().trim());
        r.setDificultad(req.dificultad());
        r.setFechaLimite(req.fechaLimite());
        r.setEntregable(req.entregable());
        r.setCriterios(req.criterios());
        r.setHabilidades(req.habilidades());
        r.setDuracionHoras(req.duracionHoras());
        r.setOfreceCertificado(req.ofreceCertificado());
        r.setOfreceEntrevista(req.ofreceEntrevista());
        if (req.publicar()) r.setEstado(EstadoReto.PUBLICADO);
    }

    private void guardarAdjunto(Reto r, MultipartFile adjunto) {
        if (adjunto == null || adjunto.isEmpty()) return;
        var a = storage.guardar(adjunto, "retos", FileStorageService.ADJUNTO_EXT, FileStorageService.MAX_ENTREGABLE);
        storage.borrar("retos", r.getAdjuntoArchivo());
        r.setAdjuntoArchivo(a.nombreGuardado());
        r.setAdjuntoNombre(a.nombreOriginal());
    }

    private Reto buscar(Long id) { return retos.findById(id).orElseThrow(() -> ApiException.notFound("Reto no encontrado")); }

    private Reto propio(Long retoId, Long userId) {
        Reto r = buscar(retoId);
        if (!r.getEmpresa().getUsuario().getId().equals(userId)) throw ApiException.forbidden("Este reto no pertenece a tu empresa");
        return r;
    }

    private PerfilEmpresa empresa(Long userId) {
        return empresas.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Perfil de empresa no encontrado"));
    }
}

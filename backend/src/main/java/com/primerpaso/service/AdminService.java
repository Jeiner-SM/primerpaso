package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.*;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.enums.EstadoReto;
import com.primerpaso.enums.RolNombre;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UsuarioRepository usuarios;
    private final PerfilEmpresaRepository empresas;
    private final RetoRepository retos;
    private final PostulacionRepository postulaciones;
    private final InsigniaRepository insignias;
    private final LogroObtenidoRepository obtenidos;
    private final CertificadoRepository certificados;
    private final MensajeContactoRepository mensajes;
    private final AuditoriaService auditoria;
    private final NotificacionService notificaciones;
    private final DtoMapper mapper;

    // ---------------- Panel ----------------

    @Transactional(readOnly = true)
    public AdminResumen resumen() {
        AdminStats s = new AdminStats(
                usuarios.countByRol_Nombre(RolNombre.ROLE_EMPRESA), empresas.countByVerificadaTrue(),
                usuarios.countByRol_Nombre(RolNombre.ROLE_ESTUDIANTE),
                retos.countByEstadoAndFechaLimiteGreaterThanEqual(EstadoReto.PUBLICADO, LocalDate.now()), retos.count(),
                postulaciones.count(), postulaciones.countByEstado(EstadoPostulacion.ENVIADA),
                postulaciones.countByEstado(EstadoPostulacion.APROBADA), postulaciones.countByEstado(EstadoPostulacion.RECHAZADA),
                insignias.count(), obtenidos.count(), certificados.count(), usuarios.countByBloqueadoTrue(), mensajes.countByAtendidoFalse());

        List<Reto> todos = retos.findAll();
        Map<String, Long> porCat = todos.stream().collect(Collectors.groupingBy(Reto::getCategoria, TreeMap::new, Collectors.counting()));
        List<ParDto> categorias = porCat.entrySet().stream().map(e -> new ParDto(e.getKey(), e.getValue())).toList();
        List<ParDto> top = empresas.findAll().stream()
                .map(e -> new ParDto(e.getRazonSocial(), postulaciones.countByRetoEmpresaId(e.getId())))
                .sorted(Comparator.comparingLong(ParDto::valor).reversed()).limit(5).toList();
        return new AdminResumen(s, usuarios.findTop6ByOrderByCreadoEnDesc().stream().map(this::aDto).toList(), categorias, top);
    }

    // ---------------- Usuarios ----------------

    @Transactional(readOnly = true)
    public List<UsuarioAdminDto> usuarios() {
        return usuarios.findAll(Sort.by(Sort.Direction.DESC, "creadoEn")).stream().map(this::aDto).toList();
    }

    @Transactional
    public UsuarioAdminDto bloquear(String actor, Long adminId, Long userId, boolean bloqueado) {
        if (adminId.equals(userId)) throw ApiException.badRequest("No puedes bloquear tu propia cuenta");
        Usuario u = usuarios.findById(userId).orElseThrow(() -> ApiException.notFound("Usuario no encontrado"));
        if (u.getRol().getNombre() == RolNombre.ROLE_ADMIN) throw ApiException.badRequest("No se puede bloquear a otro administrador");
        u.setBloqueado(bloqueado);
        usuarios.save(u);
        auditoria.registrar(actor, bloqueado ? "USUARIO_BLOQUEADO" : "USUARIO_DESBLOQUEADO", u.getEmail());
        return aDto(u);
    }

    private UsuarioAdminDto aDto(Usuario u) {
        return new UsuarioAdminDto(u.getId(), u.getEmail(), u.getNombreCompleto(), u.getRol().getNombre().name(), u.isBloqueado(), u.getCreadoEn(), u.getUltimoAcceso());
    }

    // ---------------- Empresas ----------------

    @Transactional(readOnly = true)
    public List<EmpresaAdminDto> empresas() {
        return empresas.findAll().stream().map(e -> new EmpresaAdminDto(e.getId(), e.getUsuario().getId(), e.getRazonSocial(), e.getRuc(),
                e.getSector(), e.getUsuario().getEmail(), Boolean.TRUE.equals(e.getVerificada()), e.getUsuario().isBloqueado(),
                retos.countByEmpresaId(e.getId()), e.getUsuario().getCreadoEn())).toList();
    }

    @Transactional
    public EmpresaAdminDto verificar(String actor, Long empresaId, boolean verificada) {
        PerfilEmpresa e = empresas.findById(empresaId).orElseThrow(() -> ApiException.notFound("Empresa no encontrada"));
        e.setVerificada(verificada);
        empresas.save(e);
        auditoria.registrar(actor, verificada ? "EMPRESA_VERIFICADA" : "VERIFICACION_RETIRADA", e.getRazonSocial());
        if (verificada) notificaciones.crear(e.getUsuario(), "VERIFICACION", "¡Tu empresa fue verificada!", "Ahora tus retos muestran la insignia de empresa verificada.", "/empresa/perfil");
        return new EmpresaAdminDto(e.getId(), e.getUsuario().getId(), e.getRazonSocial(), e.getRuc(), e.getSector(), e.getUsuario().getEmail(),
                verificada, e.getUsuario().isBloqueado(), retos.countByEmpresaId(e.getId()), e.getUsuario().getCreadoEn());
    }

    // ---------------- Retos ----------------

    @Transactional(readOnly = true)
    public List<RetoDto> retos() {
        return retos.findAll(Sort.by(Sort.Direction.DESC, "creadoEn")).stream()
                .map(r -> mapper.reto(r, null, postulaciones.countByRetoId(r.getId()), null)).toList();
    }

    @Transactional
    public RetoDto cerrarReto(String actor, Long retoId) {
        Reto r = retos.findById(retoId).orElseThrow(() -> ApiException.notFound("Reto no encontrado"));
        r.setEstado(EstadoReto.CERRADO);
        retos.save(r);
        auditoria.registrar(actor, "RETO_CERRADO", r.getTitulo());
        return mapper.reto(r, null, postulaciones.countByRetoId(retoId), null);
    }

    @Transactional
    public RetoDto destacarReto(String actor, Long retoId, boolean destacado) {
        Reto r = retos.findById(retoId).orElseThrow(() -> ApiException.notFound("Reto no encontrado"));
        r.setDestacado(destacado);
        retos.save(r);
        auditoria.registrar(actor, destacado ? "RETO_DESTACADO" : "RETO_NO_DESTACADO", r.getTitulo());
        return mapper.reto(r, null, postulaciones.countByRetoId(retoId), null);
    }

    // ---------------- Insignias otorgadas ----------------

    @Transactional(readOnly = true)
    public List<InsigniaOtorgadaDto> insigniasOtorgadas() {
        List<InsigniaOtorgadaDto> lista = new ArrayList<>();
        insignias.findAllByOrderByObtenidaEnDesc().forEach(i -> lista.add(new InsigniaOtorgadaDto("RETO", i.getTitulo(),
                "Validada por " + i.getEmpresaNombre(), i.getEstudiante().getNombreCompleto(), i.getObtenidaEn())));
        obtenidos.findAllByOrderByObtenidoEnDesc().forEach(o -> lista.add(new InsigniaOtorgadaDto("LOGRO", o.getLogro().getNombre(),
                "Umbral: " + o.getLogro().getUmbral() + (o.getLogro().getCategoria() == null ? " retos aprobados" : " retos de " + o.getLogro().getCategoria()),
                o.getEstudiante().getNombreCompleto(), o.getObtenidoEn())));
        lista.sort(Comparator.comparing(InsigniaOtorgadaDto::fecha).reversed());
        return lista;
    }

    // ---------------- Mensajes de contacto ----------------

    @Transactional(readOnly = true)
    public List<MensajeDto> mensajes() {
        return mensajes.findAllByOrderByCreadaEnDesc().stream().map(this::aDtoMsg).toList();
    }

    @Transactional
    public MensajeDto atender(String actor, Long id, boolean atendido) {
        MensajeContacto m = mensajes.findById(id).orElseThrow(() -> ApiException.notFound("Mensaje no encontrado"));
        m.setAtendido(atendido);
        mensajes.save(m);
        auditoria.registrar(actor, "MENSAJE_" + (atendido ? "ATENDIDO" : "REABIERTO"), m.getAsunto());
        return aDtoMsg(m);
    }

    private MensajeDto aDtoMsg(MensajeContacto m) {
        return new MensajeDto(m.getId(), m.getNombre(), m.getEmail(), m.getAsunto(), m.getMensaje(), Boolean.TRUE.equals(m.getAtendido()), m.getCreadaEn());
    }
}

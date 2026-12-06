package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.*;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerfilService {
    private final PerfilEstudianteRepository perfilesEst;
    private final PerfilEmpresaRepository perfilesEmp;
    private final UsuarioRepository usuarios;
    private final InsigniaRepository insignias;
    private final PostulacionRepository postulaciones;
    private final CertificadoRepository certificados;
    private final LogroObtenidoRepository obtenidos;
    private final LogroService logroService;
    private final AuthService authService;
    private final FileStorageService storage;
    private final DtoMapper mapper;

    // ---------------- Estudiante ("El Nuevo CV") ----------------

    @Transactional
    public PerfilEstudianteDto estudiante(Long userId) {
        return aDto(perfilEst(userId));
    }

    @Transactional
    public PerfilEstudianteDto actualizarEstudiante(Long userId, PerfilEstudianteUpdate req) {
        PerfilEstudiante p = perfilEst(userId);
        Usuario u = p.getUsuario();
        u.setNombres(req.nombres().trim());
        u.setApellidos(req.apellidos().trim());
        usuarios.save(u);
        p.setCarrera(req.carrera());
        p.setDescripcion(req.descripcion());
        p.setCiudad(req.ciudad());
        p.setLinkedin(req.linkedin());
        p.setPortafolio(req.portafolio());
        p.setPerfilPublico(req.perfilPublico());
        p.setAreasInteres(new HashSet<>(req.areasInteres()));
        p.setHabilidades(req.habilidades() == null ? new HashSet<>() : req.habilidades().stream()
                .map(h -> new Habilidad(h.nombre().trim(), h.nivel())).collect(Collectors.toSet()));
        return aDto(perfilesEst.save(p));
    }

    private PerfilEstudianteDto aDto(PerfilEstudiante p) {
        if (p.getSlug() == null) { p.setSlug(authService.nuevoSlug()); perfilesEst.save(p); } // cuentas anteriores a esta version
        Usuario u = p.getUsuario();
        List<HabilidadDto> habilidades = p.getHabilidades().stream().map(h -> new HabilidadDto(h.getNombre(), h.getNivel()))
                .sorted(Comparator.comparingInt(HabilidadDto::nivel).reversed()).toList();
        List<InsigniaDto> ins = insignias.findByEstudianteIdOrderByObtenidaEnDesc(u.getId()).stream().map(mapper::insignia).toList();
        List<CertificadoDto> certs = certificados.findByEstudianteIdOrderByEmitidoEnDesc(u.getId()).stream().map(mapper::certificado).toList();
        Double promedio = postulaciones.findByEstudianteIdOrderByEnviadoEnDesc(u.getId()).stream().map(Postulacion::getPuntaje)
                .filter(Objects::nonNull).mapToInt(Integer::intValue).average().stream().boxed().findFirst().orElse(null);
        return new PerfilEstudianteDto(u.getNombres(), u.getApellidos(), u.getEmail(), u.getFechaNacimiento(), p.getCarrera(),
                p.getDescripcion(), p.getCiudad(), p.getLinkedin(), p.getPortafolio(), Boolean.TRUE.equals(p.getPerfilPublico()),
                p.getSlug(), p.getAreasInteres(), habilidades, ins, logroService.progreso(u.getId()), certs, ins.size(),
                postulaciones.countByEstudianteId(u.getId()), promedio);
    }

    /** Nuevo CV publico: solo si el estudiante activo "perfil publico". No incluye correo ni fecha de nacimiento. */
    @Transactional(readOnly = true)
    public PerfilPublicoDto publico(String slug) {
        PerfilEstudiante p = perfilesEst.findBySlug(slug).filter(x -> Boolean.TRUE.equals(x.getPerfilPublico()))
                .orElseThrow(() -> ApiException.notFound("Este perfil no existe o no es público"));
        Usuario u = p.getUsuario();
        return new PerfilPublicoDto(u.getNombreCompleto(), p.getCarrera(), p.getDescripcion(), p.getCiudad(), p.getLinkedin(), p.getPortafolio(),
                p.getAreasInteres(),
                p.getHabilidades().stream().map(h -> new HabilidadDto(h.getNombre(), h.getNivel())).sorted(Comparator.comparingInt(HabilidadDto::nivel).reversed()).toList(),
                insignias.findByEstudianteIdOrderByObtenidaEnDesc(u.getId()).stream().map(mapper::insignia).toList(),
                obtenidos.findByEstudianteIdOrderByObtenidoEnDesc(u.getId()).stream().map(o -> mapper.logro(o.getLogro(), 0)).toList(),
                certificados.findByEstudianteIdOrderByEmitidoEnDesc(u.getId()).stream().map(mapper::certificado).toList());
    }

    // ---------------- Empresa ----------------

    @Transactional(readOnly = true)
    public PerfilEmpresaDto empresa(Long userId) { return aDto(perfilEmp(userId)); }

    @Transactional
    public PerfilEmpresaDto actualizarEmpresa(Long userId, PerfilEmpresaUpdate req) {
        PerfilEmpresa p = perfilEmp(userId);
        p.setRazonSocial(req.razonSocial().trim());
        p.setSector(req.sector().trim());
        p.setDescripcion(req.descripcion());
        p.setSitioWeb(req.sitioWeb());
        p.setCiudad(req.ciudad());
        p.getUsuario().setNombres(req.nombreContacto().trim());
        usuarios.save(p.getUsuario());
        return aDto(perfilesEmp.save(p));
    }

    @Transactional
    public PerfilEmpresaDto subirLogo(Long userId, MultipartFile logo) {
        PerfilEmpresa p = perfilEmp(userId);
        var a = storage.guardar(logo, "logos", FileStorageService.LOGO_EXT, FileStorageService.MAX_LOGO);
        storage.borrar("logos", p.getLogoArchivo());
        p.setLogoArchivo(a.nombreGuardado());
        return aDto(perfilesEmp.save(p));
    }

    private PerfilEmpresaDto aDto(PerfilEmpresa p) {
        return new PerfilEmpresaDto(p.getUsuario().getEmail(), p.getRazonSocial(), p.getRuc(), p.getSector(), p.getDescripcion(),
                p.getSitioWeb(), p.getCiudad(), p.getUsuario().getNombres(), mapper.logoUrl(p), Boolean.TRUE.equals(p.getVerificada()));
    }

    private PerfilEstudiante perfilEst(Long userId) {
        return perfilesEst.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Perfil no encontrado"));
    }

    private PerfilEmpresa perfilEmp(Long userId) {
        return perfilesEmp.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Perfil no encontrado"));
    }
}

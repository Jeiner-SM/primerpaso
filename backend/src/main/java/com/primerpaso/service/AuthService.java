package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.*;
import com.primerpaso.enums.RolNombre;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.*;
import com.primerpaso.security.JwtService;
import com.primerpaso.security.UsuarioPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final AuthenticationManager authManager;
    private final UsuarioRepository usuarios;
    private final RolRepository roles;
    private final PerfilEstudianteRepository perfilesEst;
    private final PerfilEmpresaRepository perfilesEmp;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final FileStorageService storage;
    private final NotificacionService notificaciones;
    private final SecureRandom random = new SecureRandom();

    public AuthResponse login(LoginRequest req) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password()));
        UsuarioPrincipal p = (UsuarioPrincipal) auth.getPrincipal();
        usuarios.findById(p.getId()).ifPresent(u -> { u.setUltimoAcceso(LocalDateTime.now()); usuarios.save(u); });
        return new AuthResponse(jwt.generar(p), p.getId(), p.getUsername(), p.getNombre(), p.getRol());
    }

    public AuthResponse me(UsuarioPrincipal p) {
        return new AuthResponse(null, p.getId(), p.getUsername(), p.getNombre(), p.getRol());
    }

    @Transactional
    public AuthResponse registrarEstudiante(RegistroEstudianteRequest r) {
        String email = r.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) throw ApiException.conflict("Ya existe una cuenta con ese correo");
        Usuario u = nuevoUsuario(email, r.password(), r.nombres().trim(), r.apellidos().trim(), RolNombre.ROLE_ESTUDIANTE);
        u.setFechaNacimiento(r.fechaNacimiento());
        usuarios.save(u);

        PerfilEstudiante pe = new PerfilEstudiante();
        pe.setUsuario(u);
        pe.setCarrera(r.carrera());
        pe.setSlug(nuevoSlug());
        pe.setAreasInteres(new HashSet<>(r.areasInteres()));
        pe.setHabilidades(r.habilidades() == null ? new HashSet<>() : r.habilidades().stream()
                .map(h -> new Habilidad(h.nombre().trim(), h.nivel())).collect(Collectors.toSet()));
        perfilesEst.save(pe);
        notificaciones.crear(u, "BIENVENIDA", "¡Bienvenido a PrimerPaso!", "Explora los retos disponibles y gana tu primera insignia.", "/estudiante/dashboard");
        return respuesta(u);
    }

    @Transactional
    public AuthResponse registrarEmpresa(RegistroEmpresaRequest r, MultipartFile logo) {
        String email = r.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) throw ApiException.conflict("Ya existe una cuenta con ese correo");
        if (perfilesEmp.existsByRuc(r.ruc())) throw ApiException.conflict("Ya existe una empresa registrada con ese RUC");

        String logoGuardado = null;
        if (logo != null && !logo.isEmpty()) {
            logoGuardado = storage.guardar(logo, "logos", FileStorageService.LOGO_EXT, FileStorageService.MAX_LOGO).nombreGuardado();
        }
        Usuario u = nuevoUsuario(email, r.password(), r.nombreContacto().trim(), null, RolNombre.ROLE_EMPRESA);
        usuarios.save(u);

        PerfilEmpresa pe = new PerfilEmpresa();
        pe.setUsuario(u);
        pe.setRazonSocial(r.razonSocial().trim());
        pe.setRuc(r.ruc());
        pe.setSector(r.sector().trim());
        pe.setDescripcion(r.descripcion());
        pe.setSitioWeb(r.sitioWeb());
        pe.setCiudad(r.ciudad());
        pe.setLogoArchivo(logoGuardado);
        perfilesEmp.save(pe);
        notificaciones.crear(u, "BIENVENIDA", "¡Bienvenida, " + pe.getRazonSocial() + "!", "Publica tu primer reto para empezar a descubrir talento. El equipo verificará tu empresa pronto.", "/empresa/retos/nuevo");
        return respuesta(u);
    }

    @Transactional
    public void cambiarPassword(Long userId, CambiarPasswordRequest req) {
        Usuario u = usuarios.findById(userId).orElseThrow(() -> ApiException.notFound("Usuario no encontrado"));
        if (!encoder.matches(req.actual(), u.getPassword())) throw ApiException.badRequest("La contraseña actual no es correcta");
        if (encoder.matches(req.nueva(), u.getPassword())) throw ApiException.badRequest("La nueva contraseña debe ser distinta de la actual");
        u.setPassword(encoder.encode(req.nueva()));
        usuarios.save(u);
    }

    /** Identificador aleatorio para el enlace publico del Nuevo CV. */
    public String nuevoSlug() {
        String alfabeto = "abcdefghjkmnpqrstuvwxyz23456789";
        String slug;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 10; i++) sb.append(alfabeto.charAt(random.nextInt(alfabeto.length())));
            slug = sb.toString();
        } while (perfilesEst.existsBySlug(slug));
        return slug;
    }

    private Usuario nuevoUsuario(String email, String pass, String nombres, String apellidos, RolNombre rol) {
        Usuario u = new Usuario();
        u.setEmail(email);
        u.setPassword(encoder.encode(pass));
        u.setNombres(nombres);
        u.setApellidos(apellidos);
        u.setRol(roles.findByNombre(rol).orElseThrow(() -> new IllegalStateException("Rol no inicializado: " + rol)));
        return u;
    }

    private AuthResponse respuesta(Usuario u) {
        UsuarioPrincipal p = new UsuarioPrincipal(u);
        return new AuthResponse(jwt.generar(p), u.getId(), u.getEmail(), u.getNombreCompleto(), p.getRol());
    }
}

package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.security.UsuarioPrincipal;
import com.primerpaso.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService admin;
    private final LogroService logros;
    private final CertificadoService certificados;
    private final AuditoriaService auditoria;

    @GetMapping("/resumen")
    public AdminResumen resumen() { return admin.resumen(); }

    // ---- Usuarios y empresas ----
    @GetMapping("/usuarios")
    public List<UsuarioAdminDto> usuarios() { return admin.usuarios(); }

    @PatchMapping("/usuarios/{id}/bloqueo")
    public UsuarioAdminDto bloqueo(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @RequestParam boolean bloqueado) {
        return admin.bloquear(p.getUsername(), p.getId(), id, bloqueado);
    }

    @GetMapping("/empresas")
    public List<EmpresaAdminDto> empresas() { return admin.empresas(); }

    @PatchMapping("/empresas/{id}/verificacion")
    public EmpresaAdminDto verificar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @RequestParam boolean verificada) {
        return admin.verificar(p.getUsername(), id, verificada);
    }

    // ---- Retos ----
    @GetMapping("/retos")
    public List<RetoDto> retos() { return admin.retos(); }

    @PatchMapping("/retos/{id}/cerrar")
    public RetoDto cerrar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return admin.cerrarReto(p.getUsername(), id); }

    @PatchMapping("/retos/{id}/destacar")
    public RetoDto destacar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @RequestParam boolean destacado) {
        return admin.destacarReto(p.getUsername(), id, destacado);
    }

    // ---- Insignias, logros y certificados ----
    @GetMapping("/insignias")
    public List<InsigniaOtorgadaDto> insignias() { return admin.insigniasOtorgadas(); }

    @GetMapping("/logros")
    public List<LogroDto> logros() { return logros.todos(); }

    @PostMapping("/logros")
    public LogroDto crearLogro(@AuthenticationPrincipal UsuarioPrincipal p, @Valid @RequestBody LogroRequest req) {
        LogroDto l = logros.crear(req);
        auditoria.registrar(p.getUsername(), "LOGRO_CREADO", l.nombre());
        return l;
    }

    @PutMapping("/logros/{id}")
    public LogroDto actualizarLogro(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @Valid @RequestBody LogroRequest req) {
        LogroDto l = logros.actualizar(id, req);
        auditoria.registrar(p.getUsername(), "LOGRO_ACTUALIZADO", l.nombre());
        return l;
    }

    @PostMapping(value = "/logros/{id}/imagen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public LogroDto subirImagen(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @RequestPart("imagen") MultipartFile imagen) {
        LogroDto l = logros.subirImagen(id, imagen);
        auditoria.registrar(p.getUsername(), "LOGRO_IMAGEN", l.nombre());
        return l;
    }

    @DeleteMapping("/logros/{id}/imagen")
    public LogroDto quitarImagen(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        LogroDto l = logros.quitarImagen(id);
        auditoria.registrar(p.getUsername(), "LOGRO_IMAGEN_QUITADA", l.nombre());
        return l;
    }

    @GetMapping("/certificados")
    public List<CertificadoDto> certificados() { return certificados.todos(); }

    // ---- Mensajes y auditoria ----
    @GetMapping("/mensajes")
    public List<MensajeDto> mensajes() { return admin.mensajes(); }

    @PatchMapping("/mensajes/{id}/atendido")
    public MensajeDto atendido(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @RequestParam boolean atendido) {
        return admin.atender(p.getUsername(), id, atendido);
    }

    @GetMapping("/auditoria")
    public List<AuditoriaDto> auditoria() { return auditoria.ultimas(); }
}

package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.security.UsuarioPrincipal;
import com.primerpaso.service.AuthService;
import com.primerpaso.service.NotificacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Funciones comunes a los tres roles: notificaciones y cambio de contrasena. */
@RestController
@RequestMapping("/api")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class CuentaController {
    private final NotificacionService notificaciones;
    private final AuthService auth;

    @GetMapping("/notificaciones")
    public List<NotificacionDto> listar(@AuthenticationPrincipal UsuarioPrincipal p) { return notificaciones.listar(p.getId()); }

    @GetMapping("/notificaciones/no-leidas")
    public Map<String, Long> noLeidas(@AuthenticationPrincipal UsuarioPrincipal p) { return Map.of("cantidad", notificaciones.noLeidas(p.getId())); }

    @PatchMapping("/notificaciones/{id}/leida")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void leida(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { notificaciones.marcarLeida(id, p.getId()); }

    @PatchMapping("/notificaciones/leer-todas")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void leerTodas(@AuthenticationPrincipal UsuarioPrincipal p) { notificaciones.marcarTodas(p.getId()); }

    @PostMapping("/cuenta/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cambiarPassword(@AuthenticationPrincipal UsuarioPrincipal p, @Valid @RequestBody CambiarPasswordRequest req) {
        auth.cambiarPassword(p.getId(), req);
    }
}

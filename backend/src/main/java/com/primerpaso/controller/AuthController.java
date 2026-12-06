package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.security.UsuarioPrincipal;
import com.primerpaso.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService auth;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) { return auth.login(req); }

    @PostMapping("/register/estudiante")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse registrarEstudiante(@Valid @RequestBody RegistroEstudianteRequest req) {
        return auth.registrarEstudiante(req);
    }

    /** multipart: parte "data" (JSON) + parte opcional "logo" (imagen). */
    @PostMapping(value = "/register/empresa", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse registrarEmpresa(@Valid @RequestPart("data") RegistroEmpresaRequest data,
                                         @RequestPart(value = "logo", required = false) MultipartFile logo) {
        return auth.registrarEmpresa(data, logo);
    }

    @GetMapping("/me")
    public AuthResponse me(@AuthenticationPrincipal UsuarioPrincipal p) { return auth.me(p); }
}

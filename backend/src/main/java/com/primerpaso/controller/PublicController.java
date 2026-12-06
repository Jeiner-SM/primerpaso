package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {
    private final PublicService publico;
    private final RetoService retos;
    private final LogroService logros;
    private final CertificadoService certificados;
    private final PerfilService perfiles;
    private final FileStorageService storage;

    @GetMapping("/stats")
    public PublicStats stats() { return publico.estadisticas(); }

    @GetMapping("/retos")
    public List<RetoDto> retos() { return retos.listarPublicos(6); }

    @GetMapping("/empresas")
    public List<EmpresaPublicaDto> empresas() { return publico.empresas(); }

    @GetMapping("/logros")
    public List<LogroDto> logros() { return logros.publicos(); }

    @PostMapping("/contacto")
    @ResponseStatus(HttpStatus.CREATED)
    public void contacto(@Valid @RequestBody ContactoRequest req) { publico.contacto(req); }

    /** Verificacion publica de un certificado por su codigo. */
    @GetMapping("/certificados/{codigo}")
    public CertificadoDto verificar(@PathVariable String codigo) { return certificados.verificar(codigo); }

    /** Nuevo CV publico (solo si el estudiante lo activo). */
    @GetMapping("/cv/{slug}")
    public PerfilPublicoDto cv(@PathVariable String slug) { return perfiles.publico(slug); }

    @GetMapping("/logos/{archivo:.+}")
    public ResponseEntity<Resource> logo(@PathVariable String archivo) {
        Resource r = storage.cargar("logos", archivo);
        String n = archivo.toLowerCase();
        MediaType tipo = n.endsWith(".png") ? MediaType.IMAGE_PNG
                : n.endsWith(".webp") ? MediaType.parseMediaType("image/webp") : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS)).contentType(tipo).body(r);
    }
}

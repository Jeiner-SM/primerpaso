package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.enums.Dificultad;
import com.primerpaso.security.UsuarioPrincipal;
import com.primerpaso.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/estudiante")
@PreAuthorize("hasRole('ESTUDIANTE')")
@RequiredArgsConstructor
public class EstudianteController {
    private final RetoService retos;
    private final PostulacionService postulaciones;
    private final PerfilService perfiles;
    private final EstudianteService estudiante;
    private final EntrevistaService entrevistas;
    private final CertificadoService certificados;
    private final LogroService logros;

    @GetMapping("/resumen")
    public EstudianteResumen resumen(@AuthenticationPrincipal UsuarioPrincipal p) { return estudiante.resumen(p.getId()); }

    // ---- Retos ----
    @GetMapping("/retos")
    public List<RetoDto> retos(@AuthenticationPrincipal UsuarioPrincipal p, @RequestParam(required = false) String categoria,
                               @RequestParam(required = false) Dificultad dificultad, @RequestParam(required = false) String q) {
        return retos.listarParaEstudiante(p.getId(), categoria, dificultad, q);
    }

    @GetMapping("/retos/{id}")
    public RetoDto reto(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return retos.detalleParaEstudiante(id, p.getId()); }

    @GetMapping("/retos/{id}/adjunto")
    public ResponseEntity<Resource> adjunto(@PathVariable Long id) { return Descargas.adjunto(retos.adjuntoParaEstudiante(id)); }

    @PostMapping("/retos/{id}/guardar")
    public Map<String, Boolean> guardar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return Map.of("guardado", retos.alternarGuardado(id, p.getId()));
    }

    @GetMapping("/guardados")
    public List<RetoDto> guardados(@AuthenticationPrincipal UsuarioPrincipal p) { return retos.retosGuardados(p.getId()); }

    // ---- Soluciones ----
    @GetMapping("/retos/{id}/mi-postulacion")
    public ResponseEntity<PostulacionDto> miPostulacion(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return postulaciones.miPostulacionAReto(id, p.getId()).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping(value = "/retos/{id}/postulaciones", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PostulacionDto postular(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id,
                                   @RequestPart("archivo") MultipartFile archivo,
                                   @RequestParam(value = "comentario", required = false) String comentario) {
        return postulaciones.enviar(id, p.getId(), archivo, comentario);
    }

    @GetMapping("/postulaciones")
    public List<PostulacionDto> misPostulaciones(@AuthenticationPrincipal UsuarioPrincipal p) { return postulaciones.misPostulaciones(p.getId()); }

    @GetMapping("/postulaciones/{id}/archivo")
    public ResponseEntity<Resource> archivo(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return Descargas.adjunto(postulaciones.descargarSolucion(id, p.getId(), false));
    }

    // ---- Entrevistas / certificados / logros ----
    @GetMapping("/entrevistas")
    public List<EntrevistaDto> entrevistas(@AuthenticationPrincipal UsuarioPrincipal p) { return entrevistas.deEstudiante(p.getId()); }

    @PostMapping("/entrevistas/{id}/respuesta")
    public EntrevistaDto responder(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @Valid @RequestBody RespuestaEntrevistaRequest req) {
        return entrevistas.responder(id, p.getId(), req);
    }

    @GetMapping("/certificados")
    public List<CertificadoDto> certificados(@AuthenticationPrincipal UsuarioPrincipal p) { return certificados.deEstudiante(p.getId()); }

    @GetMapping("/logros")
    public List<LogroProgresoDto> logros(@AuthenticationPrincipal UsuarioPrincipal p) { return logros.progreso(p.getId()); }

    // ---- Perfil ----
    @GetMapping("/perfil")
    public PerfilEstudianteDto perfil(@AuthenticationPrincipal UsuarioPrincipal p) { return perfiles.estudiante(p.getId()); }

    @PutMapping("/perfil")
    public PerfilEstudianteDto actualizar(@AuthenticationPrincipal UsuarioPrincipal p, @Valid @RequestBody PerfilEstudianteUpdate req) {
        return perfiles.actualizarEstudiante(p.getId(), req);
    }
}

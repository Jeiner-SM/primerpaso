package com.primerpaso.controller;

import com.primerpaso.dto.Dtos.*;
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

@RestController
@RequestMapping("/api/empresa")
@PreAuthorize("hasRole('EMPRESA')")
@RequiredArgsConstructor
public class EmpresaController {
    private final RetoService retos;
    private final PostulacionService postulaciones;
    private final PerfilService perfiles;
    private final EmpresaService empresa;
    private final EntrevistaService entrevistas;
    private final CertificadoService certificados;

    @GetMapping("/stats")
    public EmpresaStats stats(@AuthenticationPrincipal UsuarioPrincipal p) { return empresa.estadisticas(p.getId()); }

    @GetMapping("/actividad")
    public List<ActividadReciente> actividad(@AuthenticationPrincipal UsuarioPrincipal p) { return empresa.actividad(p.getId()); }

    @GetMapping("/candidatos")
    public List<CandidatoResumen> candidatos(@AuthenticationPrincipal UsuarioPrincipal p) { return empresa.candidatos(p.getId()); }

    // ---- Retos ----
    @GetMapping("/retos")
    public List<RetoDto> misRetos(@AuthenticationPrincipal UsuarioPrincipal p) { return retos.listarDeEmpresa(p.getId()); }

    @GetMapping("/retos/{id}")
    public RetoDto reto(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return retos.detalleDeEmpresa(id, p.getId()); }

    @PostMapping(value = "/retos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public RetoDto crear(@AuthenticationPrincipal UsuarioPrincipal p, @Valid @RequestPart("data") RetoRequest data,
                         @RequestPart(value = "adjunto", required = false) MultipartFile adjunto) {
        return retos.crear(p.getId(), data, adjunto);
    }

    @PutMapping(value = "/retos/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public RetoDto actualizar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @Valid @RequestPart("data") RetoRequest data,
                              @RequestPart(value = "adjunto", required = false) MultipartFile adjunto) {
        return retos.actualizar(id, p.getId(), data, adjunto);
    }

    @PatchMapping("/retos/{id}/publicar")
    public RetoDto publicar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return retos.publicar(id, p.getId()); }

    @PatchMapping("/retos/{id}/cerrar")
    public RetoDto cerrar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return retos.cerrar(id, p.getId()); }

    @DeleteMapping("/retos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { retos.eliminar(id, p.getId()); }

    @GetMapping("/retos/{id}/adjunto")
    public ResponseEntity<Resource> adjunto(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return Descargas.adjunto(retos.adjuntoParaEmpresa(id, p.getId()));
    }

    // ---- Evaluacion a ciegas, certificados y entrevistas ----
    @GetMapping("/retos/{id}/postulaciones")
    public List<PostulacionAnonimaDto> postulaciones(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return postulaciones.anonimasDeReto(id, p.getId());
    }

    @PostMapping("/postulaciones/{id}/evaluacion")
    public PostulacionAnonimaDto evaluar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @Valid @RequestBody EvaluacionRequest req) {
        return postulaciones.evaluar(id, p.getId(), req);
    }

    @GetMapping("/postulaciones/{id}/archivo")
    public ResponseEntity<Resource> archivo(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) {
        return Descargas.adjunto(postulaciones.descargarSolucion(id, p.getId(), true));
    }

    @PostMapping("/postulaciones/{id}/certificado")
    @ResponseStatus(HttpStatus.CREATED)
    public CertificadoDto emitirCertificado(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return certificados.emitir(id, p.getId()); }

    @PostMapping("/postulaciones/{id}/entrevista")
    @ResponseStatus(HttpStatus.CREATED)
    public EntrevistaDto proponerEntrevista(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id, @Valid @RequestBody EntrevistaRequest req) {
        return entrevistas.proponer(id, p.getId(), req);
    }

    @GetMapping("/entrevistas")
    public List<EntrevistaDto> entrevistas(@AuthenticationPrincipal UsuarioPrincipal p) { return entrevistas.deEmpresa(p.getId()); }

    @PatchMapping("/entrevistas/{id}/cancelar")
    public EntrevistaDto cancelar(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return entrevistas.cancelar(id, p.getId()); }

    @PatchMapping("/entrevistas/{id}/realizada")
    public EntrevistaDto realizada(@AuthenticationPrincipal UsuarioPrincipal p, @PathVariable Long id) { return entrevistas.marcarRealizada(id, p.getId()); }

    @GetMapping("/certificados")
    public List<CertificadoDto> certificados(@AuthenticationPrincipal UsuarioPrincipal p) { return certificados.deEmpresa(p.getId()); }

    // ---- Perfil ----
    @GetMapping("/perfil")
    public PerfilEmpresaDto perfil(@AuthenticationPrincipal UsuarioPrincipal p) { return perfiles.empresa(p.getId()); }

    @PutMapping("/perfil")
    public PerfilEmpresaDto actualizarPerfil(@AuthenticationPrincipal UsuarioPrincipal p, @Valid @RequestBody PerfilEmpresaUpdate req) {
        return perfiles.actualizarEmpresa(p.getId(), req);
    }

    @PostMapping(value = "/perfil/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PerfilEmpresaDto logo(@AuthenticationPrincipal UsuarioPrincipal p, @RequestPart("logo") MultipartFile logo) {
        return perfiles.subirLogo(p.getId(), logo);
    }
}

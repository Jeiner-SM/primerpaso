package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.*;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@Component
public class DtoMapper {
    public static final String LOGO_BASE = "/api/public/logos/";

    public String logoUrl(PerfilEmpresa e) { return e.getLogoArchivo() == null ? null : LOGO_BASE + e.getLogoArchivo(); }

    private static boolean si(Boolean b) { return Boolean.TRUE.equals(b); }

    public RetoDto reto(Reto r, Boolean yaPostulado, Long numPostulaciones, Boolean guardado) {
        PerfilEmpresa e = r.getEmpresa();
        List<String> hab = r.getHabilidades() == null || r.getHabilidades().isBlank() ? List.of()
                : Arrays.stream(r.getHabilidades().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
        return new RetoDto(r.getId(), r.getTitulo(), r.getDescripcion(), r.getCategoria(), r.getDificultad(),
                r.getFechaLimite(), r.getEstado(), r.getFechaLimite().isBefore(LocalDate.now()), e.getId(),
                e.getRazonSocial(), e.getSector(), logoUrl(e), si(e.getVerificada()), r.getAdjuntoNombre(), yaPostulado,
                numPostulaciones, guardado, r.getEntregable(), r.getCriterios(), hab, r.getDuracionHoras(),
                si(r.getOfreceCertificado()), si(r.getOfreceEntrevista()), si(r.getDestacado()));
    }

    public InsigniaDto insignia(Insignia i) {
        return new InsigniaDto(i.getId(), i.getTitulo(), i.getEmpresaNombre(), i.getReto().getCategoria(), i.getObtenidaEn());
    }

    public CertificadoDto certificado(Certificado c) {
        PerfilEmpresa e = c.getReto().getEmpresa();
        return new CertificadoDto(c.getCodigo(), c.getEstudiante().getNombreCompleto(), c.getReto().getTitulo(),
                c.getReto().getCategoria(), e.getRazonSocial(), logoUrl(e), si(e.getVerificada()), c.getPuntaje(), c.getEmitidoEn());
    }

    /** revelar=true muestra el nombre del candidato (solo la empresa duena, tras aprobar). */
    public EntrevistaDto entrevista(Entrevista e, boolean revelar, String codigoAnonimo) {
        Reto r = e.getPostulacion().getReto();
        return new EntrevistaDto(e.getId(), e.getPostulacion().getId(), r.getId(), r.getTitulo(), e.getEmpresa().getRazonSocial(),
                revelar ? e.getEstudiante().getNombreCompleto() : null, codigoAnonimo, e.getFechaHora(), e.getModalidad(),
                e.getLugarOEnlace(), e.getMensaje(), e.getEstado(), e.getRespuesta(), e.getCreadaEn());
    }

    public LogroDto logro(Logro l, long totalOtorgados) {
        return new LogroDto(l.getId(), l.getNombre(), l.getDescripcion(), l.getIconoKey(), l.getColor(),
                l.getImagenArchivo() == null ? null : LOGO_BASE + l.getImagenArchivo(), l.getCategoria(), l.getUmbral(),
                !Boolean.FALSE.equals(l.getActivo()), totalOtorgados);
    }

    public NotificacionDto notificacion(Notificacion n) {
        return new NotificacionDto(n.getId(), n.getTipo(), n.getTitulo(), n.getMensaje(), n.getEnlace(), si(n.getLeida()), n.getCreadaEn());
    }
}

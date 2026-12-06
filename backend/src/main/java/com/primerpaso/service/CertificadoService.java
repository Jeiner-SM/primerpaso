package com.primerpaso.service;

import com.primerpaso.dto.Dtos.CertificadoDto;
import com.primerpaso.entity.Certificado;
import com.primerpaso.entity.Postulacion;
import com.primerpaso.enums.EstadoPostulacion;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.CertificadoRepository;
import com.primerpaso.repository.PerfilEmpresaRepository;
import com.primerpaso.repository.PostulacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CertificadoService {
    private static final String ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final CertificadoRepository certificados;
    private final PostulacionRepository postulaciones;
    private final PerfilEmpresaRepository empresas;
    private final NotificacionService notificaciones;
    private final DtoMapper mapper;
    private final SecureRandom random = new SecureRandom();

    /** La empresa emite el certificado de una solucion APROBADA de su reto. */
    @Transactional
    public CertificadoDto emitir(Long postulacionId, Long empresaUserId) {
        Postulacion p = postulaciones.findById(postulacionId).orElseThrow(() -> ApiException.notFound("Solución no encontrada"));
        if (!p.getReto().getEmpresa().getUsuario().getId().equals(empresaUserId)) throw ApiException.forbidden("Este reto no pertenece a tu empresa");
        if (p.getEstado() != EstadoPostulacion.APROBADA) throw ApiException.badRequest("Solo se certifican soluciones aprobadas");
        if (certificados.findByPostulacionId(postulacionId).isPresent()) throw ApiException.conflict("Ya se emitió el certificado de esta solución");

        Certificado c = new Certificado();
        c.setCodigo(generarCodigo());
        c.setPostulacion(p);
        c.setEstudiante(p.getEstudiante());
        c.setReto(p.getReto());
        c.setPuntaje(p.getPuntaje());
        certificados.save(c);
        notificaciones.crear(p.getEstudiante(), "CERTIFICADO", "Recibiste un certificado",
                p.getReto().getEmpresa().getRazonSocial() + " certificó tu solución «" + p.getReto().getTitulo() + "».", "/estudiante/certificados");
        return mapper.certificado(c);
    }

    private String generarCodigo() {
        String codigo;
        do {
            StringBuilder sb = new StringBuilder("PP-");
            for (int i = 0; i < 8; i++) {
                if (i == 4) sb.append('-');
                sb.append(ALFABETO.charAt(random.nextInt(ALFABETO.length())));
            }
            codigo = sb.toString();
        } while (certificados.existsByCodigo(codigo));
        return codigo;
    }

    @Transactional(readOnly = true)
    public List<CertificadoDto> deEstudiante(Long userId) {
        return certificados.findByEstudianteIdOrderByEmitidoEnDesc(userId).stream().map(mapper::certificado).toList();
    }

    @Transactional(readOnly = true)
    public List<CertificadoDto> deEmpresa(Long userId) {
        var e = empresas.findByUsuarioId(userId).orElseThrow(() -> ApiException.notFound("Empresa no encontrada"));
        return certificados.findByRetoEmpresaIdOrderByEmitidoEnDesc(e.getId()).stream().map(mapper::certificado).toList();
    }

    @Transactional(readOnly = true)
    public List<CertificadoDto> todos() {
        return certificados.findAllByOrderByEmitidoEnDesc().stream().map(mapper::certificado).toList();
    }

    /** Verificacion publica: cualquiera puede comprobar que un certificado es autentico. */
    @Transactional(readOnly = true)
    public CertificadoDto verificar(String codigo) {
        return certificados.findByCodigo(codigo.trim().toUpperCase()).map(mapper::certificado)
                .orElseThrow(() -> ApiException.notFound("No existe un certificado con ese código"));
    }
}

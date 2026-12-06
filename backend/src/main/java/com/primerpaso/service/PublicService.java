package com.primerpaso.service;

import com.primerpaso.dto.Dtos.*;
import com.primerpaso.entity.MensajeContacto;
import com.primerpaso.enums.EstadoReto;
import com.primerpaso.enums.RolNombre;
import com.primerpaso.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/** Datos de la Landing Page y formulario de contacto: no requieren autenticacion ni exponen informacion personal. */
@Service
@RequiredArgsConstructor
public class PublicService {
    private final UsuarioRepository usuarios;
    private final RetoRepository retos;
    private final InsigniaRepository insignias;
    private final CertificadoRepository certificados;
    private final PerfilEmpresaRepository empresas;
    private final MensajeContactoRepository mensajes;
    private final DtoMapper mapper;

    @Transactional(readOnly = true)
    public PublicStats estadisticas() {
        return new PublicStats(usuarios.countByRol_Nombre(RolNombre.ROLE_EMPRESA), usuarios.countByRol_Nombre(RolNombre.ROLE_ESTUDIANTE),
                retos.countByEstadoAndFechaLimiteGreaterThanEqual(EstadoReto.PUBLICADO, LocalDate.now()), insignias.count(), certificados.count());
    }

    @Transactional(readOnly = true)
    public List<EmpresaPublicaDto> empresas() {
        return empresas.findAll().stream().limit(12)
                .map(e -> new EmpresaPublicaDto(e.getRazonSocial(), e.getSector(), mapper.logoUrl(e), Boolean.TRUE.equals(e.getVerificada()))).toList();
    }

    @Transactional
    public void contacto(ContactoRequest r) {
        MensajeContacto m = new MensajeContacto();
        m.setNombre(r.nombre().trim());
        m.setEmail(r.email().trim());
        m.setAsunto(r.asunto().trim());
        m.setMensaje(r.mensaje().trim());
        mensajes.save(m);
    }
}

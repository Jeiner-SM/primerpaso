package com.primerpaso.service;

import com.primerpaso.dto.Dtos.AuditoriaDto;
import com.primerpaso.entity.Auditoria;
import com.primerpaso.repository.AuditoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditoriaService {
    private final AuditoriaRepository repo;

    @Transactional
    public void registrar(String actor, String accion, String detalle) {
        Auditoria a = new Auditoria();
        a.setActor(actor);
        a.setAccion(accion);
        a.setDetalle(detalle != null && detalle.length() > 490 ? detalle.substring(0, 490) : detalle);
        repo.save(a);
    }

    @Transactional(readOnly = true)
    public List<AuditoriaDto> ultimas() {
        return repo.findTop200ByOrderByCreadaEnDesc().stream()
                .map(a -> new AuditoriaDto(a.getId(), a.getActor(), a.getAccion(), a.getDetalle(), a.getCreadaEn())).toList();
    }
}

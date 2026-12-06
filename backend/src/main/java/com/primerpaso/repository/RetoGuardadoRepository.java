package com.primerpaso.repository;

import com.primerpaso.entity.RetoGuardado;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RetoGuardadoRepository extends JpaRepository<RetoGuardado, Long> {
    List<RetoGuardado> findByUsuarioIdOrderByCreadoEnDesc(Long usuarioId);
    Optional<RetoGuardado> findByUsuarioIdAndRetoId(Long usuarioId, Long retoId);
    boolean existsByUsuarioIdAndRetoId(Long usuarioId, Long retoId);
}

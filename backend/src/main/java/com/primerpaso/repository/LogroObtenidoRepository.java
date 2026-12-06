package com.primerpaso.repository;

import com.primerpaso.entity.LogroObtenido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LogroObtenidoRepository extends JpaRepository<LogroObtenido, Long> {
    List<LogroObtenido> findByEstudianteIdOrderByObtenidoEnDesc(Long estudianteId);
    List<LogroObtenido> findAllByOrderByObtenidoEnDesc();
    boolean existsByEstudianteIdAndLogroId(Long estudianteId, Long logroId);
    long countByLogroId(Long logroId);
}

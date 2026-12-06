package com.primerpaso.repository;

import com.primerpaso.entity.Insignia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InsigniaRepository extends JpaRepository<Insignia, Long> {
    List<Insignia> findByEstudianteIdOrderByObtenidaEnDesc(Long estudianteId);
    List<Insignia> findAllByOrderByObtenidaEnDesc();
    boolean existsByEstudianteIdAndRetoId(Long estudianteId, Long retoId);
}

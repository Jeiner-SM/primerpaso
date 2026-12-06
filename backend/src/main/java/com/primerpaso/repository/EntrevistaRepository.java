package com.primerpaso.repository;

import com.primerpaso.entity.Entrevista;
import com.primerpaso.enums.EstadoEntrevista;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EntrevistaRepository extends JpaRepository<Entrevista, Long> {
    List<Entrevista> findByEmpresaIdOrderByFechaHoraAsc(Long empresaId);
    List<Entrevista> findByEstudianteIdOrderByFechaHoraAsc(Long estudianteId);
    Optional<Entrevista> findFirstByPostulacionIdOrderByCreadaEnDesc(Long postulacionId);
    long countByEmpresaIdAndEstado(Long empresaId, EstadoEntrevista estado);
    long countByEstudianteIdAndEstado(Long estudianteId, EstadoEntrevista estado);
}

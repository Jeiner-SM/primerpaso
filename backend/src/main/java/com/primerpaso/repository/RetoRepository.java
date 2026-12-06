package com.primerpaso.repository;

import com.primerpaso.entity.Reto;
import com.primerpaso.enums.EstadoReto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface RetoRepository extends JpaRepository<Reto, Long> {
    List<Reto> findByEmpresaIdOrderByCreadoEnDesc(Long empresaId);
    List<Reto> findByEstadoAndFechaLimiteGreaterThanEqualOrderByFechaLimiteAsc(EstadoReto estado, LocalDate hoy);
    long countByEstadoAndFechaLimiteGreaterThanEqual(EstadoReto estado, LocalDate hoy);
    long countByEmpresaIdAndEstado(Long empresaId, EstadoReto estado);
    long countByEmpresaId(Long empresaId);
    long countByEstado(EstadoReto estado);
}

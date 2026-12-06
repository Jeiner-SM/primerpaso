package com.primerpaso.repository;

import com.primerpaso.entity.Postulacion;
import com.primerpaso.enums.EstadoPostulacion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PostulacionRepository extends JpaRepository<Postulacion, Long> {
    List<Postulacion> findByRetoIdOrderByEnviadoEnAsc(Long retoId);
    List<Postulacion> findByEstudianteIdOrderByEnviadoEnDesc(Long estudianteId);
    Optional<Postulacion> findByRetoIdAndEstudianteId(Long retoId, Long estudianteId);
    boolean existsByRetoIdAndEstudianteId(Long retoId, Long estudianteId);
    long countByRetoId(Long retoId);
    long countByEstado(EstadoPostulacion estado);
    List<Postulacion> findTop8ByRetoEmpresaIdOrderByEnviadoEnDesc(Long empresaId);
    List<Postulacion> findByRetoEmpresaIdAndEstadoOrderByEvaluadoEnDesc(Long empresaId, EstadoPostulacion estado);
    List<Postulacion> findByRetoEmpresaId(Long empresaId);
    long countByEstudianteIdAndEstadoAndRetoCategoriaIgnoreCase(Long estudianteId, EstadoPostulacion estado, String categoria);
    long countByEstudianteId(Long estudianteId);
    long countByEstudianteIdAndEstado(Long estudianteId, EstadoPostulacion estado);
    long countByRetoEmpresaId(Long empresaId);
    long countByRetoEmpresaIdAndEstado(Long empresaId, EstadoPostulacion estado);
}

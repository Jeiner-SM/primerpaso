package com.primerpaso.repository;

import com.primerpaso.entity.Certificado;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CertificadoRepository extends JpaRepository<Certificado, Long> {
    Optional<Certificado> findByCodigo(String codigo);
    Optional<Certificado> findByPostulacionId(Long postulacionId);
    boolean existsByCodigo(String codigo);
    List<Certificado> findByEstudianteIdOrderByEmitidoEnDesc(Long estudianteId);
    List<Certificado> findByRetoEmpresaIdOrderByEmitidoEnDesc(Long empresaId);
    List<Certificado> findAllByOrderByEmitidoEnDesc();
    long countByRetoEmpresaId(Long empresaId);
}

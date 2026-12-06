package com.primerpaso.repository;

import com.primerpaso.entity.PerfilEstudiante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PerfilEstudianteRepository extends JpaRepository<PerfilEstudiante, Long> {
    Optional<PerfilEstudiante> findByUsuarioId(Long usuarioId);
    Optional<PerfilEstudiante> findBySlug(String slug);
    boolean existsBySlug(String slug);
}

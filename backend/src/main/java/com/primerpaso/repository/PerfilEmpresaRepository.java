package com.primerpaso.repository;

import com.primerpaso.entity.PerfilEmpresa;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PerfilEmpresaRepository extends JpaRepository<PerfilEmpresa, Long> {
    Optional<PerfilEmpresa> findByUsuarioId(Long usuarioId);
    boolean existsByRuc(String ruc);
    long countByVerificadaTrue();
    List<PerfilEmpresa> findByLogoArchivoIsNotNull();
}

package com.primerpaso.repository;

import com.primerpaso.entity.Usuario;
import com.primerpaso.enums.RolNombre;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRol_Nombre(RolNombre nombre);
    long countByBloqueadoTrue();
    java.util.List<Usuario> findTop6ByOrderByCreadoEnDesc();
}

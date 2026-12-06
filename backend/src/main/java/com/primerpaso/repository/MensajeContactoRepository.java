package com.primerpaso.repository;

import com.primerpaso.entity.MensajeContacto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MensajeContactoRepository extends JpaRepository<MensajeContacto, Long> {
    List<MensajeContacto> findAllByOrderByCreadaEnDesc();
    long countByAtendidoFalse();
}

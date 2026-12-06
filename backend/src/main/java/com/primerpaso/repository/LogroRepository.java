package com.primerpaso.repository;

import com.primerpaso.entity.Logro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LogroRepository extends JpaRepository<Logro, Long> {
    List<Logro> findByActivoTrueOrderByUmbralAsc();
    List<Logro> findAllByOrderByUmbralAsc();
}

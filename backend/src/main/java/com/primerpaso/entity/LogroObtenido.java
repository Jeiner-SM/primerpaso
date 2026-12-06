package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "logros_obtenidos", uniqueConstraints = @UniqueConstraint(columnNames = {"estudiante_id", "logro_id"}))
@Getter @Setter @NoArgsConstructor
public class LogroObtenido {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "estudiante_id")
    private Usuario estudiante;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "logro_id")
    private Logro logro;

    @Column(nullable = false)
    private LocalDateTime obtenidoEn = LocalDateTime.now();
}

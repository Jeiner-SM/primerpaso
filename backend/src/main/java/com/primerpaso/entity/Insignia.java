package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Insignia digital ganada al aprobar un reto; reemplaza la "experiencia laboral". */
@Entity
@Table(name = "insignias", uniqueConstraints = @UniqueConstraint(columnNames = {"estudiante_id", "reto_id"}))
@Getter @Setter @NoArgsConstructor
public class Insignia {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "estudiante_id")
    private Usuario estudiante;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "reto_id")
    private Reto reto;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private String empresaNombre;

    @Column(nullable = false)
    private LocalDateTime obtenidaEn = LocalDateTime.now();
}

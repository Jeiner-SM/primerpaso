package com.primerpaso.entity;

import com.primerpaso.enums.EstadoPostulacion;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Solucion de un estudiante a un reto. Un estudiante solo puede postular una vez por reto. */
@Entity
@Table(name = "postulaciones", uniqueConstraints = @UniqueConstraint(columnNames = {"reto_id", "estudiante_id"}))
@Getter @Setter @NoArgsConstructor
public class Postulacion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "reto_id")
    private Reto reto;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "estudiante_id")
    private Usuario estudiante;

    /** Codigo aleatorio con el que la empresa ve al candidato (evaluacion a ciegas). */
    @Column(nullable = false, length = 20)
    private String codigoAnonimo;

    @Column(nullable = false)
    private String archivo;
    @Column(nullable = false)
    private String archivoNombre;

    @Column(length = 1000)
    private String comentario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoPostulacion estado = EstadoPostulacion.ENVIADA;

    @Column(length = 2000)
    private String feedback;

    /** Rubrica 1-5 y puntaje final 0-100 (promedio * 20). */
    private Integer calidad;
    private Integer creatividad;
    private Integer claridad;
    private Integer puntaje;

    @Column(nullable = false, updatable = false)
    private LocalDateTime enviadoEn = LocalDateTime.now();
    private LocalDateTime evaluadoEn;
}

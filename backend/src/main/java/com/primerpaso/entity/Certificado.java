package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Certificado de experiencia emitido por una empresa al aprobar una solucion. Se puede verificar publicamente por codigo. */
@Entity
@Table(name = "certificados")
@Getter @Setter @NoArgsConstructor
public class Certificado {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String codigo;

    @OneToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "postulacion_id", unique = true)
    private Postulacion postulacion;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "estudiante_id")
    private Usuario estudiante;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "reto_id")
    private Reto reto;

    private Integer puntaje;

    @Column(nullable = false)
    private LocalDateTime emitidoEn = LocalDateTime.now();
}

package com.primerpaso.entity;

import com.primerpaso.enums.Dificultad;
import com.primerpaso.enums.EstadoReto;
import jakarta.persistence.*;
import org.hibernate.annotations.ColumnDefault;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "retos")
@Getter @Setter @NoArgsConstructor
public class Reto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "empresa_id")
    private PerfilEmpresa empresa;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Column(nullable = false, length = 4000)
    private String descripcion;

    @Column(nullable = false, length = 80)
    private String categoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Dificultad dificultad = Dificultad.MEDIA;

    @Column(nullable = false)
    private LocalDate fechaLimite;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoReto estado = EstadoReto.BORRADOR;

    /** Archivo del caso (base de datos ficticia, manual, etc.) guardado con nombre UUID. */
    @Column(length = 1000)
    private String entregable;

    @Column(length = 1000)
    private String criterios;

    /** Habilidades requeridas separadas por coma. */
    @Column(length = 300)
    private String habilidades;

    private Integer duracionHoras;

    @ColumnDefault("false")
    private Boolean ofreceCertificado = false;
    @ColumnDefault("false")
    private Boolean ofreceEntrevista = false;
    @ColumnDefault("false")
    private Boolean destacado = false;

    private String adjuntoArchivo;
    private String adjuntoNombre;

    @Column(nullable = false, updatable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();
}

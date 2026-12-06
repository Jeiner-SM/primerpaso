package com.primerpaso.entity;

import com.primerpaso.enums.EstadoEntrevista;
import com.primerpaso.enums.Modalidad;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "entrevistas")
@Getter @Setter @NoArgsConstructor
public class Entrevista {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "postulacion_id")
    private Postulacion postulacion;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "empresa_id")
    private PerfilEmpresa empresa;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "estudiante_id")
    private Usuario estudiante;

    @Column(nullable = false)
    private LocalDateTime fechaHora;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Modalidad modalidad = Modalidad.VIRTUAL;

    @Column(nullable = false, length = 300)
    private String lugarOEnlace;

    @Column(length = 1000)
    private String mensaje;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoEntrevista estado = EstadoEntrevista.PROPUESTA;

    @Column(length = 500)
    private String respuesta;

    @Column(nullable = false, updatable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();
}

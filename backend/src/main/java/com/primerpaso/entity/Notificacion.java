package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

@Entity
@Table(name = "notificaciones")
@Getter @Setter @NoArgsConstructor
public class Notificacion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false, length = 30)
    private String tipo;
    @Column(nullable = false, length = 200)
    private String titulo;
    @Column(length = 500)
    private String mensaje;
    @Column(length = 200)
    private String enlace;

    @ColumnDefault("false")
    private Boolean leida = false;

    @Column(nullable = false, updatable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();
}

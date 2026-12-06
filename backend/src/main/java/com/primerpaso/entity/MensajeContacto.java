package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

@Entity
@Table(name = "mensajes_contacto")
@Getter @Setter @NoArgsConstructor
public class MensajeContacto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombre;
    @Column(nullable = false, length = 150)
    private String email;
    @Column(nullable = false, length = 200)
    private String asunto;
    @Column(nullable = false, length = 2000)
    private String mensaje;

    @ColumnDefault("false")
    private Boolean atendido = false;

    @Column(nullable = false, updatable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();
}

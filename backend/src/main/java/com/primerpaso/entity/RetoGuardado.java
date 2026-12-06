package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "retos_guardados", uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "reto_id"}))
@Getter @Setter @NoArgsConstructor
public class RetoGuardado {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "reto_id")
    private Reto reto;

    @Column(nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();
}

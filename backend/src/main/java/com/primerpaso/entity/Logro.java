package com.primerpaso.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

/**
 * Logro de plataforma configurable por el admin: icono/imagen, color y umbral de desbloqueo
 * (numero de retos aprobados, globales o de una categoria).
 */
@Entity
@Table(name = "logros")
@Getter @Setter @NoArgsConstructor
public class Logro {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(length = 300)
    private String descripcion;

    /** Clave del icono del catalogo del frontend (star, rocket, trophy...). */
    @Column(nullable = false, length = 30)
    private String iconoKey = "star";

    @Column(nullable = false, length = 7)
    private String color = "#047857";

    /** Imagen subida opcionalmente; si existe reemplaza al icono. */
    private String imagenArchivo;

    /** null = cuenta todos los retos aprobados; con valor = solo los de esa area. */
    @Column(length = 80)
    private String categoria;

    @Column(nullable = false)
    private Integer umbral = 1;

    @ColumnDefault("true")
    private Boolean activo = true;

    @Column(nullable = false, updatable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();
}

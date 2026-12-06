package com.primerpaso.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.ColumnDefault;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "perfiles_empresa")
@Getter @Setter @NoArgsConstructor
public class PerfilEmpresa {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", unique = true)
    private Usuario usuario;

    @Column(nullable = false, length = 200)
    private String razonSocial;

    @Column(nullable = false, unique = true, length = 11)
    private String ruc;

    @Column(nullable = false, length = 100)
    private String sector;

    @Column(length = 2000)
    private String descripcion;

    private String sitioWeb;

    /** Nombre del archivo del logo dentro de uploads/logos. */
    private String logoArchivo;

    @Column(length = 100)
    private String ciudad;

    /** Una empresa verificada por el administrador muestra una insignia de confianza. */
    @ColumnDefault("false")
    private Boolean verificada = false;
}

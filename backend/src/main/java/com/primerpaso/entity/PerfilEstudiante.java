package com.primerpaso.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.ColumnDefault;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "perfiles_estudiante")
@Getter @Setter @NoArgsConstructor
public class PerfilEstudiante {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", unique = true)
    private Usuario usuario;

    private String carrera;

    @Column(length = 600)
    private String descripcion;

    @Column(length = 100)
    private String ciudad;
    @Column(length = 200)
    private String linkedin;
    @Column(length = 200)
    private String portafolio;

    /** Si es true, el "Nuevo CV" se puede ver en /cv/{slug} sin iniciar sesion. */
    @ColumnDefault("false")
    private Boolean perfilPublico = false;

    @Column(unique = true, length = 20)
    private String slug;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "estudiante_areas", joinColumns = @JoinColumn(name = "perfil_id"))
    @Column(name = "area")
    private Set<String> areasInteres = new HashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "estudiante_habilidades", joinColumns = @JoinColumn(name = "perfil_id"))
    private Set<Habilidad> habilidades = new HashSet<>();
}

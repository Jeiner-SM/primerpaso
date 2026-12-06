package com.primerpaso.entity;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Habilidad tecnica con nivel 1-100 (alimenta la barra de habilidades del "Nuevo CV"). */
@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @EqualsAndHashCode
public class Habilidad {
    private String nombre;
    private int nivel;
}

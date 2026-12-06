package com.primerpaso.security;

import com.primerpaso.entity.Usuario;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/** Adaptador Usuario -> UserDetails. Se inyecta en los controladores con @AuthenticationPrincipal. */
public class UsuarioPrincipal implements UserDetails {
    private final Long id;
    private final String email;
    private final String password;
    private final String nombre;
    private final String rol;
    private final boolean bloqueado;

    public UsuarioPrincipal(Usuario u) {
        this.id = u.getId();
        this.email = u.getEmail();
        this.password = u.getPassword();
        this.nombre = u.getNombreCompleto();
        this.rol = u.getRol().getNombre().name();
        this.bloqueado = u.isBloqueado();
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getRol() { return rol; }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return List.of(new SimpleGrantedAuthority(rol)); }
    @Override public String getPassword() { return password; }
    @Override public String getUsername() { return email; }
    @Override public boolean isAccountNonLocked() { return !bloqueado; }
}

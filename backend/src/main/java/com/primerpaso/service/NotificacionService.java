package com.primerpaso.service;

import com.primerpaso.dto.Dtos.NotificacionDto;
import com.primerpaso.entity.Notificacion;
import com.primerpaso.entity.Usuario;
import com.primerpaso.exception.ApiException;
import com.primerpaso.repository.NotificacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificacionService {
    private final NotificacionRepository repo;
    private final DtoMapper mapper;

    /** Crea una notificacion; se une a la transaccion que la invoca. */
    @Transactional
    public void crear(Usuario destino, String tipo, String titulo, String mensaje, String enlace) {
        Notificacion n = new Notificacion();
        n.setUsuario(destino);
        n.setTipo(tipo);
        n.setTitulo(titulo);
        n.setMensaje(mensaje);
        n.setEnlace(enlace);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificacionDto> listar(Long userId) {
        return repo.findTop50ByUsuarioIdOrderByCreadaEnDesc(userId).stream().map(mapper::notificacion).toList();
    }

    @Transactional(readOnly = true)
    public long noLeidas(Long userId) { return repo.countByUsuarioIdAndLeidaFalse(userId); }

    @Transactional
    public void marcarLeida(Long id, Long userId) {
        Notificacion n = repo.findById(id).orElseThrow(() -> ApiException.notFound("Notificación no encontrada"));
        if (!n.getUsuario().getId().equals(userId)) throw ApiException.forbidden("No puedes modificar esta notificación");
        n.setLeida(true);
        repo.save(n);
    }

    @Transactional
    public void marcarTodas(Long userId) {
        List<Notificacion> l = repo.findByUsuarioIdAndLeidaFalse(userId);
        l.forEach(n -> n.setLeida(true));
        repo.saveAll(l);
    }
}

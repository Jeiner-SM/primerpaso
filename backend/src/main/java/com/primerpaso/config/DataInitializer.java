package com.primerpaso.config;

import com.primerpaso.entity.*;
import com.primerpaso.enums.*;
import com.primerpaso.repository.*;
import com.primerpaso.service.FileStorageService;
import com.primerpaso.service.LogroService;
import com.primerpaso.service.NotificacionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Al arrancar: roles, usuario Admin y logros por defecto. Con app.seed-demo=true ademas carga datos de demostracion
 * (empresas, retos, estudiantes, soluciones, certificados, entrevistas). Todo es idempotente: se puede reiniciar sin duplicar.
 */
@Component
public class DataInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RolRepository roles;
    private final UsuarioRepository usuarios;
    private final PerfilEmpresaRepository empresas;
    private final PerfilEstudianteRepository estudiantes;
    private final RetoRepository retos;
    private final InsigniaRepository insignias;
    private final LogroRepository logros;
    private final PostulacionRepository postulaciones;
    private final CertificadoRepository certificados;
    private final EntrevistaRepository entrevistas;
    private final FileStorageService storage;
    private final LogroService logroService;
    private final NotificacionService notificaciones;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbc;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean seedDemo;

    public DataInitializer(RolRepository roles, UsuarioRepository usuarios, PerfilEmpresaRepository empresas,
                           PerfilEstudianteRepository estudiantes, RetoRepository retos, InsigniaRepository insignias,
                           LogroRepository logros, PostulacionRepository postulaciones, CertificadoRepository certificados,
                           EntrevistaRepository entrevistas, FileStorageService storage, LogroService logroService,
                           NotificacionService notificaciones, PasswordEncoder encoder, JdbcTemplate jdbc,
                           @Value("${app.admin.email}") String adminEmail, @Value("${app.admin.password}") String adminPassword,
                           @Value("${app.seed-demo}") boolean seedDemo) {
        this.roles = roles; this.usuarios = usuarios; this.empresas = empresas; this.estudiantes = estudiantes;
        this.retos = retos; this.insignias = insignias; this.logros = logros; this.postulaciones = postulaciones;
        this.certificados = certificados; this.entrevistas = entrevistas; this.storage = storage; this.logroService = logroService;
        this.notificaciones = notificaciones; this.encoder = encoder; this.jdbc = jdbc;
        this.adminEmail = adminEmail; this.adminPassword = adminPassword; this.seedDemo = seedDemo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        migrar();
        for (RolNombre n : RolNombre.values()) {
            if (roles.findByNombre(n).isEmpty()) roles.save(new Rol(n));
        }
        if (!usuarios.existsByEmailIgnoreCase(adminEmail)) {
            crearUsuario(adminEmail, adminPassword, "Administrador", "PrimerPaso", RolNombre.ROLE_ADMIN);
            log.info("Usuario admin creado: {}", adminEmail);
        }
        if (logros.count() == 0) sembrarLogros();
        if (seedDemo) {
            if (!usuarios.existsByEmailIgnoreCase("empresa@primerpaso.com")) sembrarDemoBase();
            completarDemo();
        }
    }

    /**
     * Hibernate (ddl-auto=update) no modifica las restricciones CHECK de los enums ya creados. Como se agrego el estado
     * PRESELECCIONADA, se elimina la restriccion antigua para que las bases existentes (p. ej. Supabase) sigan funcionando.
     */
    private void migrar() {
        try {
            jdbc.execute("ALTER TABLE postulaciones DROP CONSTRAINT IF EXISTS postulaciones_estado_check");
        } catch (Exception e) {
            log.debug("Migración omitida: {}", e.getMessage());
        }
    }

    // ---------------- Logros por defecto ----------------

    private void logro(String nombre, String desc, String icono, String color, String categoria, int umbral) {
        Logro l = new Logro();
        l.setNombre(nombre); l.setDescripcion(desc); l.setIconoKey(icono); l.setColor(color); l.setCategoria(categoria); l.setUmbral(umbral);
        logros.save(l);
    }

    private void sembrarLogros() {
        logro("Primer Paso", "Aprobaste tu primer reto.", "flag", "#047857", null, 1);
        logro("En marcha", "Aprobaste 3 retos.", "rocket", "#0369a1", null, 3);
        logro("Referente", "Aprobaste 5 retos: ya eres un referente.", "trophy", "#b45309", null, 5);
        logro("Mente de datos", "Aprobaste 2 retos de Datos.", "chart", "#6d28d9", "Datos", 2);
        logro("Código en acción", "Aprobaste 2 retos de Desarrollo de Software.", "code", "#be123c", "Desarrollo de Software", 2);
        logro("Ojo creativo", "Aprobaste un reto de Diseño.", "palette", "#c2410c", "Diseño", 1);
        log.info("Logros por defecto creados");
    }

    // ---------------- Datos de demostracion ----------------

    private Usuario crearUsuario(String email, String pass, String nombres, String apellidos, RolNombre rol) {
        Usuario u = new Usuario();
        u.setEmail(email);
        u.setPassword(encoder.encode(pass));
        u.setNombres(nombres);
        u.setApellidos(apellidos);
        u.setRol(roles.findByNombre(rol).orElseThrow());
        return usuarios.save(u);
    }

    private PerfilEmpresa empresa(String email, String razon, String ruc, String sector, String ciudad, String desc) {
        Usuario u = crearUsuario(email, "Empresa123!", "Contacto " + razon, null, RolNombre.ROLE_EMPRESA);
        PerfilEmpresa p = new PerfilEmpresa();
        p.setUsuario(u); p.setRazonSocial(razon); p.setRuc(ruc); p.setSector(sector); p.setDescripcion(desc);
        p.setCiudad(ciudad); p.setVerificada(true);
        return empresas.save(p);
    }

    private Reto reto(PerfilEmpresa e, String titulo, String desc, String cat, Dificultad d, int dias, EstadoReto estado) {
        Reto r = new Reto();
        r.setEmpresa(e); r.setTitulo(titulo); r.setDescripcion(desc); r.setCategoria(cat);
        r.setDificultad(d); r.setFechaLimite(LocalDate.now().plusDays(dias)); r.setEstado(estado);
        return retos.save(r);
    }

    private PerfilEstudiante estudiante(String email, String nombres, String apellidos, String carrera, String ciudad, String desc,
                                        Set<String> areas, Set<Habilidad> habs, boolean publico, String slug) {
        Usuario u = crearUsuario(email, "Estudiante123!", nombres, apellidos, RolNombre.ROLE_ESTUDIANTE);
        u.setFechaNacimiento(LocalDate.of(2003, 8, 20));
        usuarios.save(u);
        PerfilEstudiante pe = new PerfilEstudiante();
        pe.setUsuario(u); pe.setCarrera(carrera); pe.setCiudad(ciudad); pe.setDescripcion(desc);
        pe.setAreasInteres(new HashSet<>(areas)); pe.setHabilidades(new HashSet<>(habs));
        pe.setPerfilPublico(publico); pe.setSlug(slug);
        return estudiantes.save(pe);
    }

    private void sembrarDemoBase() {
        PerfilEmpresa retail = empresa("empresa@primerpaso.com", "NovaRetail SAC", "20123456781", "Retail", "Lima", "Cadena de tiendas que busca optimizar su operación con ideas frescas.");
        PerfilEmpresa datos = empresa("datapulse@primerpaso.com", "DataPulse Analytics", "20123456782", "Datos y analítica", "Lima", "Consultora de analítica de datos para empresas de consumo masivo.");
        PerfilEmpresa logi = empresa("logimind@primerpaso.com", "LogiMind Perú", "20123456783", "Logística", "Callao", "Operador logístico con foco en última milla.");

        reto(retail, "Reduce las mermas en tienda", "Analiza los datos de inventario y propón un plan para reducir las mermas en un 15%. Entrega un PDF de máximo 3 páginas.", "Logística", Dificultad.MEDIA, 12, EstadoReto.PUBLICADO);
        reto(retail, "Campaña para captar jóvenes", "Diseña una campaña digital de bajo presupuesto para atraer clientes de 18 a 25 años a nuestras tiendas.", "Marketing", Dificultad.BASICA, 20, EstadoReto.PUBLICADO);
        reto(datos, "Insights para mejorar la retención", "Con un conjunto de datos ficticio de usuarios, genera tres hallazgos clave y una recomendación accionable.", "Datos", Dificultad.ALTA, 9, EstadoReto.PUBLICADO);
        reto(logi, "Ruta de entrega más corta", "Propón un algoritmo o método que optimice las rutas de entrega de última milla y reduzca costos operativos.", "Desarrollo de Software", Dificultad.ALTA, 15, EstadoReto.PUBLICADO);
        reto(logi, "Rediseña la pantalla de seguimiento", "Crea una propuesta de rediseño de la pantalla de seguimiento de pedidos para mejorar la experiencia del cliente.", "Diseño", Dificultad.MEDIA, 25, EstadoReto.PUBLICADO);
        reto(datos, "Análisis de ventas del primer trimestre", "Reto cerrado de ejemplo.", "Datos", Dificultad.MEDIA, -30, EstadoReto.CERRADO);
        reto(retail, "Propuesta de layout de tienda", "Reto cerrado de ejemplo.", "Diseño", Dificultad.BASICA, -20, EstadoReto.CERRADO);

        Usuario est = crearUsuario("estudiante@primerpaso.com", "Estudiante123!", "Diego", "Ramírez", RolNombre.ROLE_ESTUDIANTE);
        est.setFechaNacimiento(LocalDate.of(2004, 5, 14));
        usuarios.save(est);
        PerfilEstudiante pe = new PerfilEstudiante();
        pe.setUsuario(est); pe.setCarrera("Ingeniería de Sistemas"); pe.setCiudad("Lima");
        pe.setDescripcion("Estudiante apasionado por la tecnología y la resolución de problemas reales.");
        pe.setAreasInteres(new HashSet<>(Set.of("Desarrollo de Software", "Datos")));
        pe.setHabilidades(new HashSet<>(Set.of(new Habilidad("Python", 70), new Habilidad("SQL", 65), new Habilidad("Angular", 55))));
        pe.setPerfilPublico(true); pe.setSlug("diego2026x");
        estudiantes.save(pe);
        log.info("Datos de demostración base cargados");
    }

    /** Idempotente: verifica empresas demo, completa campos nuevos de retos, agrega retos extra y actividad de ejemplo. */
    private void completarDemo() {
        List<PerfilEmpresa> demo = empresas.findAll().stream().filter(e -> e.getRuc().startsWith("201234567")).toList();
        if (demo.isEmpty()) return;
        for (PerfilEmpresa e : demo) {
            if (!Boolean.TRUE.equals(e.getVerificada())) { e.setVerificada(true); empresas.save(e); }
            if (e.getCiudad() == null) { e.setCiudad("Lima"); empresas.save(e); }
        }
        for (Reto r : retos.findAll()) {
            if (r.getEntregable() != null || !r.getEmpresa().getRuc().startsWith("201234567")) continue;
            r.setEntregable("Un archivo PDF (máx. 3 páginas) o ZIP con tu propuesta y el análisis que la respalda.");
            r.setCriterios("Calidad técnica, creatividad de la solución y claridad de la comunicación (rúbrica de 1 a 5).");
            r.setHabilidades(switch (r.getCategoria()) {
                case "Datos" -> "SQL, Python, Visualización";
                case "Desarrollo de Software" -> "Algoritmos, Python, APIs";
                case "Diseño" -> "UX/UI, Figma, Investigación";
                case "Marketing" -> "Redes sociales, Copywriting, Analítica";
                default -> "Análisis, Excel, Resolución de problemas";
            });
            r.setDuracionHoras(r.getDificultad() == Dificultad.ALTA ? 12 : r.getDificultad() == Dificultad.MEDIA ? 8 : 5);
            r.setOfreceCertificado(true);
            r.setOfreceEntrevista(r.getDificultad() != Dificultad.BASICA);
            r.setDestacado(r.getTitulo().startsWith("Insights"));
            retos.save(r);
        }
        agregarRetosExtra(demo);
        try {
            sembrarActividad();
        } catch (RuntimeException e) {
            log.warn("No se pudo cargar la actividad de demostración (¿almacenamiento no disponible?): {}", e.getMessage());
        }
    }

    private void agregarRetosExtra(List<PerfilEmpresa> demo) {
        Set<String> existentes = retos.findAll().stream().map(Reto::getTitulo).collect(Collectors.toSet());
        PerfilEmpresa retail = demo.stream().filter(e -> e.getRuc().endsWith("1")).findFirst().orElse(demo.get(0));
        PerfilEmpresa datos = demo.stream().filter(e -> e.getRuc().endsWith("2")).findFirst().orElse(demo.get(0));
        PerfilEmpresa logi = demo.stream().filter(e -> e.getRuc().endsWith("3")).findFirst().orElse(demo.get(0));
        Object[][] extra = {
            {retail, "Programa de fidelización", "Propón un programa de puntos para clientes frecuentes, con reglas, beneficios y un plan de lanzamiento.", "Marketing", Dificultad.MEDIA, 18, "Redes sociales, CRM, Analítica", 8, false},
            {datos, "Dashboard de ventas", "Diseña un tablero con los 5 indicadores que un gerente comercial debería revisar cada semana.", "Datos", Dificultad.BASICA, 14, "Excel, Visualización, SQL", 6, false},
            {logi, "Chatbot de atención al cliente", "Define el flujo conversacional de un chatbot para consultas de estado de pedido y reclamos.", "Desarrollo de Software", Dificultad.MEDIA, 22, "APIs, UX conversacional", 10, true},
            {retail, "Gestión de inventario con alertas", "Describe un sistema simple de alertas de quiebre de stock para tiendas pequeñas.", "Operaciones", Dificultad.BASICA, 28, "Excel, Procesos", 5, false},
        };
        for (Object[] x : extra) {
            if (existentes.contains((String) x[1])) continue;
            Reto r = reto((PerfilEmpresa) x[0], (String) x[1], (String) x[2], (String) x[3], (Dificultad) x[4], (Integer) x[5], EstadoReto.PUBLICADO);
            r.setEntregable("Un archivo PDF (máx. 3 páginas) o ZIP con tu propuesta.");
            r.setCriterios("Calidad técnica, creatividad y claridad (rúbrica de 1 a 5).");
            r.setHabilidades((String) x[6]); r.setDuracionHoras((Integer) x[7]);
            r.setOfreceCertificado(true); r.setOfreceEntrevista((Boolean) x[8]);
            retos.save(r);
        }
    }

    private byte[] pdfDemo() {
        return ("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n"
                + "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF").getBytes(StandardCharsets.UTF_8);
    }

    private Postulacion postulacion(Reto reto, Usuario est, String codigo, EstadoPostulacion estado, Integer c, Integer cr, Integer cl, String feedback, int diasAtras) {
        var f = storage.guardarBytes("soluciones", "pdf", "solucion_" + codigo.toLowerCase() + ".pdf", pdfDemo());
        Postulacion p = new Postulacion();
        p.setReto(reto); p.setEstudiante(est); p.setCodigoAnonimo(codigo);
        p.setArchivo(f.nombreGuardado()); p.setArchivoNombre(f.nombreOriginal());
        p.setComentario("Solución de demostración.");
        p.setEstado(estado);
        p.setEnviadoEn(LocalDateTime.now().minusDays(diasAtras));
        if (estado != EstadoPostulacion.ENVIADA) {
            p.setCalidad(c); p.setCreatividad(cr); p.setClaridad(cl);
            p.setPuntaje((int) Math.round((c + cr + cl) / 3.0 * 20));
            p.setFeedback(feedback);
            p.setEvaluadoEn(LocalDateTime.now().minusDays(Math.max(0, diasAtras - 1)));
        }
        return postulaciones.save(p);
    }

    /** Actividad de ejemplo para que los paneles se vean con informacion realista. */
    private void sembrarActividad() {
        if (postulaciones.count() > 0) return;
        Usuario diego = usuarios.findByEmailIgnoreCase("estudiante@primerpaso.com").orElse(null);
        if (diego == null) return;
        List<Reto> todos = retos.findAll();
        java.util.function.Function<String, Reto> porTitulo = t -> todos.stream().filter(r -> r.getTitulo().equals(t)).findFirst().orElse(null);
        Reto mermas = porTitulo.apply("Reduce las mermas en tienda"), campana = porTitulo.apply("Campaña para captar jóvenes"),
             insights = porTitulo.apply("Insights para mejorar la retención"), ruta = porTitulo.apply("Ruta de entrega más corta"),
             ventas = porTitulo.apply("Análisis de ventas del primer trimestre"), layout = porTitulo.apply("Propuesta de layout de tienda");
        if (mermas == null || ventas == null || layout == null) return;

        PerfilEstudiante valeria = estudiante("valeria@primerpaso.com", "Valeria", "Torres", "Administración", "Lima", "Me encantan los datos y la logística.",
                Set.of("Logística", "Datos"), Set.of(new Habilidad("Excel", 80), new Habilidad("Power BI", 60)), true, "valeria26k");
        PerfilEstudiante marco = estudiante("marco@primerpaso.com", "Marco", "Quispe", "Ingeniería Industrial", "Arequipa", "Busco mejorar procesos.",
                Set.of("Logística", "Operaciones"), Set.of(new Habilidad("Lean", 55), new Habilidad("Excel", 70)), false, "marco26m4");
        PerfilEstudiante lucia = estudiante("lucia@primerpaso.com", "Lucía", "Fernández", "Marketing", "Lima", "Creativa y analítica.",
                Set.of("Marketing", "Diseño"), Set.of(new Habilidad("Canva", 85), new Habilidad("Copywriting", 70)), false, "lucia26p7");
        PerfilEstudiante andres = estudiante("andres@primerpaso.com", "Andrés", "Castillo", "Ciencias de la Computación", "Trujillo", "Me apasiona programar.",
                Set.of("Desarrollo de Software", "Datos"), Set.of(new Habilidad("Java", 75), new Habilidad("SQL", 70)), true, "andres26q2");

        // Diego: dos retos cerrados ya aprobados, con certificado y una entrevista propuesta
        Postulacion p1 = postulacion(ventas, diego, "CAND-D1A9F2", EstadoPostulacion.APROBADA, 5, 4, 5, "Excelente análisis y storytelling con los datos. ¡Felicitaciones!", 40);
        Postulacion p2 = postulacion(layout, diego, "CAND-D2B7C4", EstadoPostulacion.APROBADA, 4, 5, 4, "Propuesta creativa y bien fundamentada.", 28);
        postulacion(campana, diego, "CAND-D3C5E8", EstadoPostulacion.ENVIADA, null, null, null, null, 1);
        insignias.findAll().stream().filter(i -> i.getEstudiante().getId().equals(diego.getId())).findAny().ifPresentOrElse(i -> {}, () -> {
            for (Postulacion p : List.of(p1, p2)) {
                Insignia i = new Insignia();
                i.setEstudiante(diego); i.setReto(p.getReto()); i.setTitulo(p.getReto().getTitulo()); i.setEmpresaNombre(p.getReto().getEmpresa().getRazonSocial());
                insignias.save(i);
            }
        });
        Certificado c = new Certificado();
        c.setCodigo("PP-DEMO-2026"); c.setPostulacion(p1); c.setEstudiante(diego); c.setReto(ventas); c.setPuntaje(p1.getPuntaje());
        certificados.save(c);
        Entrevista e = new Entrevista();
        e.setPostulacion(p2); e.setEmpresa(layout.getEmpresa()); e.setEstudiante(diego);
        e.setFechaHora(LocalDateTime.now().plusDays(3).withHour(10).withMinute(0).withSecond(0).withNano(0));
        e.setModalidad(Modalidad.VIRTUAL); e.setLugarOEnlace("https://meet.google.com/demo-primerpaso");
        e.setMensaje("¡Nos encantó tu propuesta! Conversemos sobre una posible práctica.");
        entrevistas.save(e);

        // Soluciones pendientes de evaluar para las empresas
        postulacion(mermas, valeria.getUsuario(), "CAND-A1F3B2", EstadoPostulacion.ENVIADA, null, null, null, null, 2);
        postulacion(mermas, marco.getUsuario(), "CAND-B2C4D3", EstadoPostulacion.ENVIADA, null, null, null, null, 1);
        postulacion(insights, lucia.getUsuario(), "CAND-C3D5E4", EstadoPostulacion.ENVIADA, null, null, null, null, 3);
        if (ruta != null) postulacion(ruta, andres.getUsuario(), "CAND-E4F6A5", EstadoPostulacion.PRESELECCIONADA, 4, 4, 3, "Buena base; falta profundizar en la complejidad del algoritmo.", 4);

        logroService.evaluar(diego);
        notificaciones.crear(diego, "ENTREVISTA", "Te invitaron a una entrevista", layout.getEmpresa().getRazonSocial() + " te propone una entrevista.", "/estudiante/entrevistas");
        notificaciones.crear(diego, "CERTIFICADO", "Recibiste un certificado", "DataPulse Analytics certificó tu solución «Análisis de ventas del primer trimestre».", "/estudiante/certificados");
        notificaciones.crear(mermas.getEmpresa().getUsuario(), "SOLUCION", "Nueva solución recibida", "El candidato CAND-A1F3B2 envió una solución a «Reduce las mermas en tienda».", "/empresa/retos/" + mermas.getId() + "/soluciones");
        log.info("Actividad de demostración cargada");
    }
}

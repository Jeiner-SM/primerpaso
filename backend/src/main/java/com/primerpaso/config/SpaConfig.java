package com.primerpaso.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Sirve la aplicacion Angular compilada (carpeta static/) desde el mismo servidor que la API.
 * Si la ruta no es un archivo existente (por ejemplo /estudiante/dashboard), devuelve index.html
 * para que el enrutador de Angular la resuelva; las rutas /api/** nunca se redirigen.
 */
@Configuration
public class SpaConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource pedido = location.createRelative(resourcePath);
                        if (pedido.exists() && pedido.isReadable()) return pedido;
                        if (resourcePath.startsWith("api/")) return null;
                        Resource index = new ClassPathResource("static/index.html");
                        return index.exists() ? index : null;
                    }
                });
    }
}

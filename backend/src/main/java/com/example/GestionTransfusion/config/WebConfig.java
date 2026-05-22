package com.example.GestionTransfusion.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**") // Autorise toutes les routes de l'API
                        .allowedOrigins("http://localhost:5173") // Autorise ton frontend React
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Autorise toutes les actions
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}
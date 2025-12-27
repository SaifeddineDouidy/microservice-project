package com.example.service_produit;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // ✅ Autoriser Actuator sans auth (Prometheus + health)
                .requestMatchers("/actuator/health", "/actuator/prometheus").permitAll()

                // (optionnel) si tu veux aussi voir la liste /actuator
                // .requestMatchers("/actuator").permitAll()

                // 🔒 Le reste protégé
                .anyRequest().authenticated()
            )
            // ton resource server Keycloak reste actif
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));

        return http.build();
    }
}

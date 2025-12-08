package com.collabspace.userservice.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // Desativa CSRF (porque estamos usando JWT, não form-based)
                .csrf(csrf -> csrf.disable())

                // Sem estado de sessão (Stateless - como deve ser com JWT)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // Configuração de autorização
                .authorizeHttpRequests(auth -> auth
                        // ✓ ENDPOINTS PÚBLICOS - SEM AUTENTICAÇÃO
                        .requestMatchers("/api/users/register").permitAll()
                        .requestMatchers("/api/users/login").permitAll()
                        .requestMatchers("/api/users/exists/**").permitAll()

                        // ✓ HEALTH CHECK
                        .requestMatchers("/actuator/**").permitAll()
                        .requestMatchers("/actuator/health").permitAll()

                        // ✗ TODOS OS OUTROS - REQUEREM AUTENTICAÇÃO
                        .anyRequest().authenticated()
                )

                // Desativa HTTP Basic Auth (usamos JWT)
                .httpBasic(basic -> basic.disable())

                // Desativa form login
                .formLogin(form -> form.disable())

                // Desativa default logout
                .logout(logout -> logout.disable());

        return http.build();
    }
}
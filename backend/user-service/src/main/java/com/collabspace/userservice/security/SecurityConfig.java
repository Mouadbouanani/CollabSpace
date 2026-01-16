package com.collabspace.userservice.security;

import jakarta.servlet.Filter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    // 2. Injecter le filtre via le constructeur
    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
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
                .authorizeHttpRequests(auth -> {
                    auth
                            .requestMatchers("/api/users/register").permitAll()
                            .requestMatchers("/api/users/login").permitAll()
                            .requestMatchers("/api/users/exists/**").permitAll()
                            .requestMatchers("/api/users/hello").permitAll()
                            .requestMatchers("/actuator/**").permitAll()
                            .anyRequest().authenticated();

                    System.out.println("Security filter chain configured");
                })

                // Desativa HTTP Basic Auth (usamos JWT)
                .httpBasic(basic -> basic.disable())

                // Desativa form login
                .formLogin(form -> form.disable())

                // Desativa default logout
                .logout(logout -> logout.disable())
                .addFilterBefore(
                    jwtAuthenticationFilter, // Votre instance de JwtAuthenticationFilter pour le User Service
                    UsernamePasswordAuthenticationFilter.class
        );

        return http.build();
    }
}
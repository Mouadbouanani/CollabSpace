package com.collabspace.userservice.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Slf4j
@Component
public class JwtTokenProvider {

    @Value("${app.jwtSecret:mySecretKeyForCollabSpaceJwtTokenGenerationAndValidation}")
    private String jwtSecret;

    @Value("${app.jwtExpirationMs:86400000}") // 24h
    private long jwtExpirationMs;

    // --- Méthode d'aide pour obtenir la clé ---
    private SecretKey getSigningKey() {
        // La clé doit être au moins de 256 bits pour HS512 (32 octets)
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    public String generateToken(Long userId, String username) {
        // La génération est correcte
        return Jwts.builder()
                .subject(username)
                .claim("userId", userId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
                .signWith(getSigningKey(), SignatureAlgorithm.HS512)
                .compact();
    }

    public String getUsernameFromToken(String token) {
        return Jwts.parser()
                // ATTENTION: Utiliser verifyWith(key) au lieu de setSigningKey(key)
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token) // Utiliser parseSignedClaims pour les versions modernes
                .getPayload()
                .getSubject();
    }

    public Long getUserIdFromToken(String token) {
        return Jwts.parser()
                // ATTENTION: Utiliser verifyWith(key) au lieu de setSigningKey(key)
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("userId", Long.class);
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    // ATTENTION: Utiliser verifyWith(key) au lieu de setSigningKey(key)
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (MalformedJwtException | ExpiredJwtException |
                 UnsupportedJwtException | IllegalArgumentException ex) {
            // log.error va capturer l'erreur, c'est utile
            log.error("JWT validation error: {}", ex.getMessage());
            return false;
        }
    }
}
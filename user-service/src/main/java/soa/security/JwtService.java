package soa.security;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final String SECRET =
        "StarlightStaysSecretKeyForJwtAuthentication2026";

    private final SecretKey secretKey =
        Keys.hmacShaKeyFor(SECRET.getBytes());

    // Generate JWT with email and role
    public String generateToken(String email, String role) {

        Instant now = Instant.now();

        return Jwts.builder()
            .claims(Map.of(
                "email", email,
                "role", role
            ))
            .issuedAt(java.util.Date.from(now))
            .expiration(
                java.util.Date.from(
                    now.plus(24, ChronoUnit.HOURS)
                )
            )
            .signWith(secretKey)
            .compact();
    }

    // Extract email
    public String extractEmail(String token) {

        Claims claims = Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();

        return claims.get("email", String.class);
    }

    // Extract role
    public String extractRole(String token) {

        Claims claims = Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();

        return claims.get("role", String.class);
    }

    // Validate JWT
    public boolean isTokenValid(String token) {

        try {
            Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token);

            return true;

        } catch (Exception e) {
            return false;
        }
    }
}

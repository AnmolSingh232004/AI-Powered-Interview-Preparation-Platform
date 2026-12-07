package com.ai.interview.backend.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.ai.interview.backend.entity.User;

import java.util.Date;

@Service
public class JWTService {

    @Value("${jwt.secret}")
    private String secretKey;

    @PostConstruct
    public void validateSecret() {
        if (secretKey == null || secretKey.isBlank()) {
            throw new IllegalStateException(
                    "jwt.secret is not set. Configure the JWT_SECRET environment variable.");
        }
        if (secretKey.length() < 32) {
            throw new IllegalStateException(
                    "jwt.secret must be at least 32 characters long.");
        }
    }

    public String generateToken(User user){
        return Jwts.builder()
                .setSubject(user.getEmail()) // identifier is email for a user
                .claim("role", user.getRole()) // role of user i.e admin or user
                .setIssuedAt(new Date()) // current time exactly
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60)) // 1 hour in milliseconds
                .signWith(Keys.hmacShaKeyFor(secretKey.getBytes()), SignatureAlgorithm.HS256) // singing token
                .compact();
    }

    public String extractEmail(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey.getBytes())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }
}

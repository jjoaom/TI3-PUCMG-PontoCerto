package com.mercearia.pontocerto.service;

import com.mercearia.pontocerto.services.JwtService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.core.userdetails.User;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    @DisplayName("Gera token e valida extração de username e validade")
    void gerar_e_validar_token() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "01234567890123456789012345678901");
        ReflectionTestUtils.setField(jwtService, "expirationMs", 60_000L);

        String token = jwtService.generateToken("alice", Set.of("USER"));
        assertNotNull(token);

        String username = jwtService.extractUsername(token);
        assertEquals("alice", username);

        var userDetails = User.withUsername("alice").password("p").roles("USER").build();
        assertTrue(jwtService.isTokenValid(token, userDetails));
    }

    @Test
    @DisplayName("Refresh token é gerado e válido pelo parser genérico")
    void gerar_refresh_token() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "01234567890123456789012345678901");

        String refresh = jwtService.generateRefreshToken("bob", Set.of("USER"));
        assertNotNull(refresh);
        assertTrue(jwtService.isTokenValid(refresh));
    }
}

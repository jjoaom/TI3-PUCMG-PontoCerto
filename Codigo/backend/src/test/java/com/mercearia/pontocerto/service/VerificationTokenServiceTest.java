package com.mercearia.pontocerto.service;

import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.model.VerificationToken;
import com.mercearia.pontocerto.model.VerificationToken.TokenType;
import com.mercearia.pontocerto.repositories.VerificationTokenRepository;
import com.mercearia.pontocerto.services.VerificationTokenService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.*;

class VerificationTokenServiceTest {

    @Test
    @DisplayName("Cria token e valida consumo")
    void cria_e_valida_token() {
        VerificationTokenRepository repo = Mockito.mock(VerificationTokenRepository.class);
        VerificationTokenService svc = new VerificationTokenService(repo);

        User user = User.builder().id(1L).username("u").enabled(true).build();
        Mockito.when(repo.save(Mockito.any(VerificationToken.class))).thenAnswer(inv -> inv.getArgument(0));
        VerificationToken token = svc.createToken(user, TokenType.CONFIRMATION, 10);
        assertNotNull(token.getToken());

        Mockito.when(repo.findByToken(token.getToken())).thenReturn(java.util.Optional.of(token));
        VerificationToken consumed = svc.validateAndConsumeToken(token.getToken(), TokenType.CONFIRMATION);
        assertEquals(token.getToken(), consumed.getToken());
    }
}

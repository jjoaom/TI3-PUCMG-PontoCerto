package com.mercearia.pontocerto.service;

import com.mercearia.pontocerto.services.PasswordValidationService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordValidationServiceTest {

    @Test
    @DisplayName("Senha válida não lança exceção")
    void senha_valida() {
        PasswordValidationService svc = new PasswordValidationService();
        assertDoesNotThrow(() -> svc.validate("Abcdef1!"));
    }

    @Test
    @DisplayName("Senha inválida lança IllegalArgumentException")
    void senha_invalida() {
        PasswordValidationService svc = new PasswordValidationService();
        assertThrows(IllegalArgumentException.class, () -> svc.validate("abc"));
    }
}

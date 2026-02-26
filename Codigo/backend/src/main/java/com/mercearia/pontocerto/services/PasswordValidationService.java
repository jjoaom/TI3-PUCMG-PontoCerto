package com.mercearia.pontocerto.services;

import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class PasswordValidationService {

    // Compiladas uma única vez, rápido e seguro
    private static final Pattern UPPER = Pattern.compile("[A-Z]");
    private static final Pattern LOWER = Pattern.compile("[a-z]");
    private static final Pattern DIGIT = Pattern.compile("\\d");
    private static final Pattern SPECIAL = Pattern.compile("[@$!%*?&]");

    // Evita DoS por strings gigantes, limite seguro
    private static final int MAX_PASSWORD_LENGTH = 256;

    public void validate(String password) {
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Senha é obrigatória.");
        }

        if (password.length() < 8) {
            throw new IllegalArgumentException("A senha deve ter pelo menos 8 caracteres.");
        }

        if (password.length() > MAX_PASSWORD_LENGTH) {
            throw new IllegalArgumentException("Senha muito longa.");
        }

        if (!UPPER.matcher(password).find()) {
            throw new IllegalArgumentException("A senha deve conter pelo menos uma letra maiúscula.");
        }

        if (!LOWER.matcher(password).find()) {
            throw new IllegalArgumentException("A senha deve conter pelo menos uma letra minúscula.");
        }

        if (!DIGIT.matcher(password).find()) {
            throw new IllegalArgumentException("A senha deve conter pelo menos um número.");
        }

        if (!SPECIAL.matcher(password).find()) {
            throw new IllegalArgumentException(
                    "A senha deve conter pelo menos um caractere especial (@$!%*?&).");
        }
    }
}

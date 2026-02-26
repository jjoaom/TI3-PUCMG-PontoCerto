package com.mercearia.pontocerto.services;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.model.VerificationToken;
import com.mercearia.pontocerto.model.VerificationToken.TokenType;
import com.mercearia.pontocerto.repositories.VerificationTokenRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VerificationTokenService {

    private final VerificationTokenRepository tokenRepository;
    private final SecureRandom random = new SecureRandom(); 

    public VerificationToken createToken(User user, TokenType type, int expirationMinutes) {
        // Se já existir um token válido para este user e tipo, apaga
        tokenRepository.findByUserAndType(user, type)
                .filter(t -> t.getExpiryDate().isAfter(LocalDateTime.now()))
                .ifPresent(tokenRepository::delete);

        
        // Gera código de 6 dígitos (de 100000 a 999999)
        int code = 100000 + this.random.nextInt(900000);
        String tokenString = String.valueOf(code);
       

        VerificationToken token = VerificationToken.builder()
                .token(tokenString) // Agora salva o código (ex: "123456")
                .user(user)
                .type(type)
                .expiryDate(LocalDateTime.now().plusMinutes(expirationMinutes))
                .build();

        return tokenRepository.save(token);
    }

    public Optional<VerificationToken> findByToken(String token) {
        return tokenRepository.findByToken(token);
    }

    @Transactional
    public VerificationToken validateAndConsumeToken(String tokenString, TokenType expectedType) {
        VerificationToken token = tokenRepository.findByToken(tokenString)
                .orElseThrow(() -> new IllegalArgumentException("Token inválido"));

        if (!token.getType().equals(expectedType)) {
            throw new IllegalArgumentException("Tipo de token inválido");
        }

        if (token.getExpiryDate().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(token);
            throw new IllegalArgumentException("Token expirado");
        }

        // Consome o token (impede reuso)
        tokenRepository.delete(token);
        return token;
    }

    @Scheduled(cron = "0 0 3 * * ?") // limpa tokens expirados às 3h da manhã
    public void cleanUpExpiredTokens() {
        tokenRepository.deleteAllExpiredSince(LocalDateTime.now());
    }
}
package com.mercearia.pontocerto.config;

import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.mercearia.pontocerto.services.PromocaoService;

import lombok.RequiredArgsConstructor;

@Component
@EnableScheduling
@RequiredArgsConstructor
public class PromocaoScheduler {

    private final PromocaoService promocaoService;

    // Executa a cada segunda as 9 da manhã
    @Scheduled(cron = "0 0 9 * * MON")
    public void desativarPromocoesExpiradas() {
        promocaoService.atualizarPromocoesExpiradas();
    }
}

package com.mercearia.pontocerto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReceitaResponseDTO {
    private Long idReceita;
    private String titulo;
    private LocalDateTime dataCriacao;
    private List<IngredienteResponseDTO> ingredientes;

    @Data
    @Builder
    public static class IngredienteResponseDTO {
        private Long idProduto;
        private String nomeProduto;
        private int quantidade;
    }
}

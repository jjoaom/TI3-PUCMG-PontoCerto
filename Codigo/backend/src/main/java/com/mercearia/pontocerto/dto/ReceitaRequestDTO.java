package com.mercearia.pontocerto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReceitaRequestDTO {
    private String titulo;
    private List<IngredienteRequestDTO> ingredientes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class IngredienteRequestDTO {
        private Long idProduto;
        private int quantidade;
    }
}

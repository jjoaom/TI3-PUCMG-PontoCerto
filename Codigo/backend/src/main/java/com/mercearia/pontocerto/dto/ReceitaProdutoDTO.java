package com.mercearia.pontocerto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;



// DTO para produtos da receita
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReceitaProdutoDTO {
    private Long idProduto;
    private String nomeProduto;
    private int quantidade;
}
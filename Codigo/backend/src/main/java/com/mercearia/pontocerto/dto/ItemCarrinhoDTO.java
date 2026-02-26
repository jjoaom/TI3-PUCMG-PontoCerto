package com.mercearia.pontocerto.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ItemCarrinhoDTO {

    private Long id;
    private Long carrinhoId;  // referência ao carrinho
    private Long produtoId;   // referência ao produto
    private Integer quantidade;

    // Construtor que recebe a entidade ItemCarrinho e mapeia para o DTO
    public ItemCarrinhoDTO(com.mercearia.pontocerto.model.ItemCarrinho item) {
        this.id = item.getId();
        this.carrinhoId = item.getCarrinho() != null ? item.getCarrinho().getId() : null;
        this.produtoId = item.getProduto() != null ? item.getProduto().getId() : null;
        this.quantidade = item.getQuantidade();
    }
}

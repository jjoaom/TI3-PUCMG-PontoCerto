package com.mercearia.pontocerto.dto;

import java.math.BigDecimal;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.mercearia.pontocerto.model.ItemPedido;

@Data
@NoArgsConstructor
public class ItemPedidoDTO {
    private Long id;
    private Long produtoId;
    private String nomeProduto;
    private int quantidade;
    private BigDecimal precoUnitario;

    public ItemPedidoDTO(ItemPedido item) {
        this.id = item.getId();
        this.produtoId = item.getProduto().getId();
        this.nomeProduto = item.getProduto().getNome();
        this.quantidade = item.getQuantidade();
        this.precoUnitario = item.getPrecoUnitario();
    }
}

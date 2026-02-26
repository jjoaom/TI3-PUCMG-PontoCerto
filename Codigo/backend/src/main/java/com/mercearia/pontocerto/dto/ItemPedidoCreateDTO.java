package com.mercearia.pontocerto.dto;

import lombok.Data;

@Data
public class ItemPedidoCreateDTO {
    private Long produtoId;
    private int quantidade;
}

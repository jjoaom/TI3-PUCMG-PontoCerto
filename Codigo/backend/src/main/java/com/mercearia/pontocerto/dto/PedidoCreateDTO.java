package com.mercearia.pontocerto.dto;

import java.util.List;

import com.mercearia.pontocerto.model.Pedido;

import lombok.Data;

@Data
public class PedidoCreateDTO {
    private Long userId;
    private List<ItemPedidoCreateDTO> itens;
    private Pedido.FormaPagamento formaPagamento;   // opcional, default DINHEIRO
    private Pedido.MetodoEntrega metodoEntrega;     // opcional, default RETIRADA_LOJA
}

package com.mercearia.pontocerto.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.mercearia.pontocerto.model.Carrinho;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CarrinhoDTO {
    public CarrinhoDTO(Carrinho carrinho) {
        this.id = carrinho.getId();
        this.dataCriacao = carrinho.getDataCriacao();
        this.userId = carrinho.getUser().getId(); // ajuste conforme seu model
        this.itens = carrinho.getItens()
            .stream()
            .map(ItemCarrinhoDTO::new) // converte cada item para DTO
            .collect(Collectors.toList());
    }

    private Long id;
    private LocalDateTime dataCriacao;
    private Long userId;
    private List<ItemCarrinhoDTO> itens;
}

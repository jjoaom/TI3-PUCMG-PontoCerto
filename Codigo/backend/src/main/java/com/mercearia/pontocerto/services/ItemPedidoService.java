package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.mercearia.pontocerto.dto.ItemPedidoDTO;
import com.mercearia.pontocerto.model.ItemPedido;
import com.mercearia.pontocerto.repositories.ItemPedidoRepository;;

@Service
public class ItemPedidoService {

    @Autowired
    private ItemPedidoRepository itemPedidoRepository;

    public List<ItemPedidoDTO> listarItensPorPedido(Long pedidoId) {
        return itemPedidoRepository.findByPedidoId(pedidoId)
                .stream()
                .map(item -> {
                    ItemPedidoDTO dto = new ItemPedidoDTO(item);
                    dto.setId(item.getId());
                    dto.setProdutoId(item.getProduto().getId());
                    dto.setNomeProduto(item.getProduto().getNome());
                    dto.setQuantidade(item.getQuantidade());
                    dto.setPrecoUnitario(item.getPrecoUnitario());
                    return dto;
                })
                .collect(Collectors.toList());
    }
}

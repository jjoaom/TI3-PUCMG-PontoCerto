package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.dto.ItemPedidoDTO;
import com.mercearia.pontocerto.services.ItemPedidoService;

@RestController
@RequestMapping("/itens")
public class ItemPedidoController {

    @Autowired
    private ItemPedidoService itemPedidoService;

    @GetMapping("/pedidos/{pedidoId}")
    public List<ItemPedidoDTO> listarPorPedido(@PathVariable Long pedidoId) {
        return itemPedidoService.listarItensPorPedido(pedidoId);
    }
}

package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.dto.PedidoCreateDTO;
import com.mercearia.pontocerto.dto.PedidoDTO;
import com.mercearia.pontocerto.model.Pedido.StatusPedido;
import com.mercearia.pontocerto.services.PedidoService;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @PostMapping
    public PedidoDTO criar(@RequestBody PedidoCreateDTO dto) {
        return pedidoService.criarPedido(dto);
    }

    @GetMapping("/{id}")
    public PedidoDTO buscarPorId(@PathVariable Long id) {
        return pedidoService.buscarPorId(id);
    }

    @GetMapping
    public List<PedidoDTO> listarTodos() {
        return pedidoService.listarTodos();
    }

    @PutMapping("/{id}/status")
    public PedidoDTO atualizarStatus(@PathVariable Long id, @RequestParam StatusPedido status) {
        return pedidoService.atualizarStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        pedidoService.deletar(id);
    }
    @GetMapping("/usuario/{userId}")
    public ResponseEntity<List<PedidoDTO>> buscarPedidosPorUsuario(@PathVariable Long userId) {
        List<PedidoDTO> pedidos = pedidoService.listarPedidosPorUsuario(userId);
        return ResponseEntity.ok(pedidos);
    }
}

package com.mercearia.pontocerto.controllers;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.dto.CarrinhoDTO;
import com.mercearia.pontocerto.model.Carrinho;
import com.mercearia.pontocerto.services.CarrinhoService;

@RestController
@RequestMapping("/carrinho")
public class CarrinhoController {

    private final CarrinhoService carrinhoService;

    public CarrinhoController(CarrinhoService carrinhoService) {
        this.carrinhoService = carrinhoService;
    }

    @PostMapping
    public ResponseEntity<CarrinhoDTO> criarCarrinho(@RequestBody Carrinho carrinho) {
        return ResponseEntity.ok(carrinhoService.criarCarrinho(carrinho));
    }

    @GetMapping
    public ResponseEntity<List<CarrinhoDTO>> listarCarrinhos() {
        return ResponseEntity.ok(carrinhoService.listarCarrinhos());
    }

    
    @GetMapping("/{id}")
    public ResponseEntity<Optional<CarrinhoDTO>> buscarPorId(@PathVariable Long id) {
        Optional<CarrinhoDTO> carrinho = carrinhoService.buscarPorId(id);
        if (carrinho == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(carrinho);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarCarrinho(@PathVariable Long id) {
        carrinhoService.deletarCarrinho(id);
        return ResponseEntity.noContent().build();
    }

    
}

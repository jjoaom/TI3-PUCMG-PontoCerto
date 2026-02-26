package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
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

import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.services.ProdutoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/produtos")
public class ProdutoController {

    private final ProdutoService service;

    // Injeção via construtor (melhor prática)
    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Produto>> getAllProducts() {
        return ResponseEntity.ok(service.listarProdutos());
    }

    @GetMapping("/categorias")
    public ResponseEntity<Produto.CategoriaProduto[]> getCategorias() {
        return ResponseEntity.ok(Produto.CategoriaProduto.values());
    }

    @PostMapping
    public ResponseEntity<Produto> criarProduto(@RequestBody @Valid Produto produto) {
        Produto novoProduto = service.salvarProduto(produto);
        return ResponseEntity
                .status(HttpStatus.CREATED) // HTTP 201
                .body(novoProduto);

    }

    // Buscar produto por nome (parcial ou completo)
    @GetMapping("/busca")
    public ResponseEntity<List<Produto>> buscarPorNome(@RequestParam String nome) {
        List<Produto> produtos = service.buscarPorNome(nome);
        return ResponseEntity.ok(produtos);
    }

    @PostMapping("/lote")
    public List<Produto> salvarLote(@RequestBody List<Produto> produtos) {
        return service.salvarLoteProdutos(produtos);
    }

    // Buscar produto por ID
    @GetMapping("/{id}")
    public ResponseEntity<Produto> buscarProduto(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Atualizar produto
    @PutMapping("/{id}")
    public ResponseEntity<Produto> atualizarProduto(@PathVariable Long id, @RequestBody Produto produto) {
        return service.buscarPorId(id)
                .map(p -> {
                    produto.setId(id); // garante que vai atualizar
                    Produto atualizado = service.salvarProduto(produto);
                    return ResponseEntity.ok(atualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Deletar produto
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarProduto(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(p -> {
                    service.deletarProduto(id);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 🔸 Listar apenas produtos em evidência
    @GetMapping("/evidencia")
    public ResponseEntity<List<Produto>> listarProdutosEmEvidencia() {
        return ResponseEntity.ok(service.listarProdutosEmEvidencia());
    }

    // 🔸 Atualizar status de evidência e valor em pontos (admin)
    @PutMapping("/{id}/evidencia")
    public ResponseEntity<Produto> atualizarEvidencia(
            @PathVariable Long id,
            @RequestParam boolean emEvidencia,
            @RequestParam(required = false) Integer valorEmPontos) {

        Produto atualizado = service.definirEvidencia(id, emEvidencia, valorEmPontos != null ? valorEmPontos : 0);
        return ResponseEntity.ok(atualizado);
    }

}

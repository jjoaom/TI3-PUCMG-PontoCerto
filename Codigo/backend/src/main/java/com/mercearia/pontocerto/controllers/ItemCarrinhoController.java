package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.dto.ItemCarrinhoDTO;
import com.mercearia.pontocerto.model.ItemCarrinho;
import com.mercearia.pontocerto.services.ItemCarrinhoService;

@RestController
@RequestMapping("/itens-carrinho")
public class ItemCarrinhoController {

    private final ItemCarrinhoService itemCarrinhoService;

    public ItemCarrinhoController(ItemCarrinhoService itemCarrinhoService) {
        this.itemCarrinhoService = itemCarrinhoService;
    }

// ATUALIZAÇÃO 24/10 - ERICK
// // Método que adiciona um item ao carrinho de compras
// 1️ Recebe o item enviado pelo cliente no corpo da requisição (@RequestBody converte JSON em ItemCarrinho)
// 2️ Chama o serviço que valida estoque e existência do produto, e salva o item se estiver tudo correto
// 3️ Retorna 200 OK com o DTO do item adicionado se a operação for bem-sucedida
// 4️ Captura IllegalArgumentException para erros de estoque (produto sem estoque ou quantidade maior que disponível) e retorna 400 Bad Request
// 5️ Captura RuntimeException para outros erros, como produto não encontrado, e retorna 404 Not Found

    @PostMapping
public ResponseEntity<?> adicionarItem(@RequestBody ItemCarrinho item) {
    try {
        ItemCarrinhoDTO novoItem = itemCarrinhoService.adicionarItem(item);
        return ResponseEntity.ok(novoItem);
    } catch (IllegalArgumentException e) {
        // ⚠️ Estoque zerado ou quantidade maior que o disponível
        return ResponseEntity.badRequest().body(e.getMessage());
    } catch (RuntimeException e) {
        // ⚠️ Produto não encontrado ou outros erros
        return ResponseEntity.status(404).body(e.getMessage());
    }
}
 
// ANTES ESTAVA ASSIM (CÓD ABAIXO), dai eu substitui pelo codigo acima para fazer a validação e mostrar uma mensagem de erro , ao inves de uma mensagem de erro tecnico como erro 500// 
  
    // @PostMapping
    // public ResponseEntity<ItemCarrinhoDTO> adicionarItem(@RequestBody ItemCarrinho item) {
   //    return ResponseEntity.ok(itemCarrinhoService.adicionarItem(item)); //  }


    // ATUALIZAÇÃO 24-10 - ERICK
   // ANTES ESTAVA ASSIM: @GetMapping("/api/carrinho/{carrinhoId}")  MAS REMOVI O /api //
   // segundo o CHATGPT, o caminho do endpoint no método listarItens() está duplicando o prefixo /api, o que vai causar erro ao tentar acessar. //
    @GetMapping("/carrinho/{carrinhoId}")
    public ResponseEntity<List<ItemCarrinhoDTO>> listarItens(@PathVariable Long carrinhoId) {
        return ResponseEntity.ok(itemCarrinhoService.listarItensDoCarrinho(carrinhoId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removerItem(@PathVariable Long id) {
        itemCarrinhoService.removerItem(id);
        return ResponseEntity.noContent().build();
    }
}

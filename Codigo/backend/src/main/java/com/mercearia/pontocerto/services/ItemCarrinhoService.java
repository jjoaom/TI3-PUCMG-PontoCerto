package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.mercearia.pontocerto.dto.ItemCarrinhoDTO;
import com.mercearia.pontocerto.model.ItemCarrinho;
import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.repositories.ItemCarrinhoRepository;
import com.mercearia.pontocerto.repositories.ProdutoRepository;

@Service
public class ItemCarrinhoService {

    private final ItemCarrinhoRepository itemCarrinhoRepository;
    private final ProdutoRepository produtoRepository;

    @Autowired
    public ItemCarrinhoService(ItemCarrinhoRepository itemCarrinhoRepository, ProdutoRepository produtoRepository) {
        this.itemCarrinhoRepository = itemCarrinhoRepository;
        this.produtoRepository = produtoRepository;
    }

    // Adicionar item no carrinho (com validação de estoque)
    public ItemCarrinhoDTO adicionarItem(ItemCarrinho item) {
        Produto produto = produtoRepository.findById(item.getProduto().getId())
                .orElseThrow(() -> new RuntimeException("Produto não encontrado"));

        // Validação de estoque
        if (produto.getEstoque() <= 0) {
            throw new IllegalArgumentException("Produto sem estoque disponível");
        }

        if (item.getQuantidade() > produto.getEstoque()) {
            throw new IllegalArgumentException("Quantidade solicitada maior que o estoque disponível");
        }

        //  Salva o item no carrinho
        ItemCarrinho salvo = itemCarrinhoRepository.save(item);

        //  Atualiza o estoque do produto
        produto.setEstoque(produto.getEstoque() - item.getQuantidade());
        produtoRepository.save(produto);

        return new ItemCarrinhoDTO(salvo);
    }

    // Listar itens de um carrinho específico
    public List<ItemCarrinhoDTO> listarItensDoCarrinho(Long carrinhoId) {
        return itemCarrinhoRepository.findByCarrinhoId(carrinhoId)
                .stream()
                .map(ItemCarrinhoDTO::new)
                .collect(Collectors.toList());
    }

    // Remover item do carrinho
    public void removerItem(Long id) {
        itemCarrinhoRepository.deleteById(id);
    }
}

package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.repositories.ProdutoRepository;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;

    public ProdutoService(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    public Produto salvarProduto(Produto produto) {
        return produtoRepository.save(produto);
    }

    public List<Produto> buscarPorNome(String nome) {
        return produtoRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Produto> listarProdutos() {
        return produtoRepository.findAll();
    }

    public List<Produto> salvarLoteProdutos(List<Produto> produtos) {

        return produtoRepository.saveAll(produtos);

    }

    // Buscar por ID
    public Optional<Produto> buscarPorId(Long id) {
        return produtoRepository.findById(id);
    }

    // Deletar
    public void deletarProduto(Long id) {
        produtoRepository.deleteById(id);
    }

    public List<Produto> listarProdutosEmEvidencia() {
        return produtoRepository.findByEmEvidenciaTrue();
    }

    public Produto definirEvidencia(Long id, boolean emEvidencia, Integer valorEmPontos) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
        produto.setEmEvidencia(emEvidencia);
        produto.setValorEmPontos(valorEmPontos);
        return produtoRepository.save(produto);
    }

}

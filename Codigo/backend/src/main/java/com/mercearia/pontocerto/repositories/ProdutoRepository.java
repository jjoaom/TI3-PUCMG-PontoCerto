package com.mercearia.pontocerto.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mercearia.pontocerto.model.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    public List<Produto> findByNomeContainingIgnoreCase(String nome);

    // Buscar produtos em evidência
    List<Produto> findByEmEvidenciaTrue();

    // Buscar produtos com pontuação definida (para o catálogo de resgate)
    List<Produto> findByEmEvidenciaTrueAndValorEmPontosGreaterThan(Integer valorMinimo);

    // Buscar por categoria + evidência
    List<Produto> findByCategoriaAndEmEvidenciaTrue(Produto.CategoriaProduto categoria);

}
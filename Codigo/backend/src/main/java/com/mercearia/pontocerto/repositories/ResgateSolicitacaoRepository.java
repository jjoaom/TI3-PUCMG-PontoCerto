package com.mercearia.pontocerto.repositories;

import java.util.Optional;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mercearia.pontocerto.model.ResgateSolicitacao;

public interface ResgateSolicitacaoRepository extends JpaRepository<ResgateSolicitacao, Long> {

    Optional<ResgateSolicitacao> findByCodigoRetirada(String codigoRetirada);

    boolean existsByCodigoRetirada(String codigoRetirada);

    // (Opcional) Para listar resgates de um usuário específico:
    List<ResgateSolicitacao> findByUserUsername(String username);
}
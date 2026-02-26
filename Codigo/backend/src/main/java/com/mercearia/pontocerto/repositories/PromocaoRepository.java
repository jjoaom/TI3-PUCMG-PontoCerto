package com.mercearia.pontocerto.repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.mercearia.pontocerto.model.Promocao;

@Repository
public interface PromocaoRepository extends JpaRepository<Promocao, Long> {

    // Lista promoções ativas, carregando o produto junto
    @Query("SELECT p FROM Promocao p JOIN FETCH p.produto WHERE p.status = true")
    List<Promocao> findAtivas();

    // Lista promoções expiradas, carregando o produto junto
    @Query("SELECT p FROM Promocao p JOIN FETCH p.produto WHERE p.dataFim < :hoje AND p.status = true")
    List<Promocao> findExpiradas(LocalDate hoje);
}

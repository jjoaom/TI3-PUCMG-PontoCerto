package com.mercearia.pontocerto.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.mercearia.pontocerto.model.RegraPontuacao;

@Repository
public interface RegraPontuacaoRepository extends JpaRepository<RegraPontuacao, Long> {
}

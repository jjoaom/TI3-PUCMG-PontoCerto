package com.mercearia.pontocerto.repositories;

import com.mercearia.pontocerto.model.ReceitaProduto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReceitaProdutoRepository extends JpaRepository<ReceitaProduto, Long> {
}

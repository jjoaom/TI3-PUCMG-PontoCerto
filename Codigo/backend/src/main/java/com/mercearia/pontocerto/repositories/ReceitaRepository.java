package com.mercearia.pontocerto.repositories;

import com.mercearia.pontocerto.model.Receita;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReceitaRepository extends JpaRepository<Receita, Long> {
    List<Receita> findByUser_Id(Long userId);
}

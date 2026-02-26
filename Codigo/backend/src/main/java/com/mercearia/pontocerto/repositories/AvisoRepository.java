package com.mercearia.pontocerto.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.mercearia.pontocerto.model.Aviso;

public interface AvisoRepository extends JpaRepository<Aviso, Long> {
}

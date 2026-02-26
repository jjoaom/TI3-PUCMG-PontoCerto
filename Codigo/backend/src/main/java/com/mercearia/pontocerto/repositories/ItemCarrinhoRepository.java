package com.mercearia.pontocerto.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mercearia.pontocerto.model.ItemCarrinho;

public interface ItemCarrinhoRepository extends JpaRepository<ItemCarrinho, Long> {

    List<ItemCarrinho> findByCarrinhoId(Long carrinhoId);
}

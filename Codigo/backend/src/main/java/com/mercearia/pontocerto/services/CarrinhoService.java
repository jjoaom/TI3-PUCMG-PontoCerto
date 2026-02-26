package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.mercearia.pontocerto.dto.CarrinhoDTO;
import com.mercearia.pontocerto.model.Carrinho;
import com.mercearia.pontocerto.repositories.CarrinhoRepository;

import jakarta.transaction.Transactional;



@Service
public class CarrinhoService {

    private final CarrinhoRepository carrinhoRepository;

    public CarrinhoService(CarrinhoRepository carrinhoRepository) {
        this.carrinhoRepository = carrinhoRepository;
    }

    // Criar um novo carrinho
    public CarrinhoDTO criarCarrinho(Carrinho carrinho) {
        Carrinho salvo = carrinhoRepository.save(carrinho);
        return new CarrinhoDTO(salvo);
    }

    // Listar todos os carrinhos
    @Transactional
    public List<CarrinhoDTO> listarCarrinhos() {
        return carrinhoRepository.findAll()
                .stream()
                .map(CarrinhoDTO::new) // converte entidade para DTO
                .collect(Collectors.toList());
    }

    // Buscar um carrinho por ID
    @Transactional
    public Optional<CarrinhoDTO> buscarPorId(Long id) {
        return carrinhoRepository.findById(id)
                .map(CarrinhoDTO::new);
    }

    // Deletar carrinho por ID
    public void deletarCarrinho(Long id) {
        carrinhoRepository.deleteById(id);
    }

    
}

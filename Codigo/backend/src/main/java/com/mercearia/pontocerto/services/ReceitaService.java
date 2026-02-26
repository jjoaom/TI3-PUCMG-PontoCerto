package com.mercearia.pontocerto.services;

import com.mercearia.pontocerto.dto.ReceitaRequestDTO;
import com.mercearia.pontocerto.dto.ReceitaResponseDTO;
import com.mercearia.pontocerto.model.*;
import com.mercearia.pontocerto.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReceitaService {

    private final ReceitaRepository receitaRepository;
    private final ReceitaProdutoRepository receitaProdutoRepository;
    private final ProdutoRepository produtoRepository;
    private final UserRepository userRepository;

    private User getUsuarioLogado(Authentication auth) {
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<ReceitaResponseDTO> listarReceitas(Authentication auth) {
        User user = getUsuarioLogado(auth);
        return receitaRepository.findByUser_Id(user.getId()).stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReceitaResponseDTO criarReceita(Authentication auth, ReceitaRequestDTO dto) {
        User user = getUsuarioLogado(auth);

        Receita novaReceita = Receita.builder()
                .titulo(dto.getTitulo())
                .user(user)
                .build();

        // ⚠️ salva primeiro e guarda a instância final
        Receita receitaSalva = receitaRepository.save(novaReceita);

        List<ReceitaProduto> ingredientes = dto.getIngredientes().stream()
                .map(i -> {
                    Produto produto = produtoRepository.findById(i.getIdProduto())
                            .orElseThrow(() -> new RuntimeException("Produto não encontrado: " + i.getIdProduto()));
                    return ReceitaProduto.builder()
                            .receita(receitaSalva)
                            .produto(produto)
                            .quantidade(i.getQuantidade())
                            .build();
                })
                .collect(Collectors.toList());

        receitaProdutoRepository.saveAll(ingredientes);
        receitaSalva.setIngredientes(ingredientes);

        return converterParaDTO(receitaSalva);
    }

    @Transactional
    public ReceitaResponseDTO atualizarReceita(Authentication auth, Long idReceita, ReceitaRequestDTO dto) {
        User user = getUsuarioLogado(auth);

        Receita receita = receitaRepository.findById(idReceita)
                .orElseThrow(() -> new RuntimeException("Receita não encontrada"));

        if (!receita.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Você não tem permissão para atualizar esta receita");
        }

        receita.setTitulo(dto.getTitulo());

        receitaProdutoRepository.deleteAll(receita.getIngredientes());
        receita.getIngredientes().clear();

        List<ReceitaProduto> novosIngredientes = dto.getIngredientes().stream()
                .map(i -> {
                    Produto produto = produtoRepository.findById(i.getIdProduto())
                            .orElseThrow(() -> new RuntimeException("Produto não encontrado: " + i.getIdProduto()));
                    return ReceitaProduto.builder()
                            .receita(receita)
                            .produto(produto)
                            .quantidade(i.getQuantidade())
                            .build();
                })
                .collect(Collectors.toList());

        receitaProdutoRepository.saveAll(novosIngredientes);
        receita.getIngredientes().addAll(novosIngredientes);

        receitaRepository.save(receita);
        return converterParaDTO(receita);
    }

    @Transactional
    public void excluirReceita(Authentication auth, Long idReceita) {
        User user = getUsuarioLogado(auth);
        Receita receita = receitaRepository.findById(idReceita)
                .orElseThrow(() -> new RuntimeException("Receita não encontrada"));

        if (!receita.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Você não tem permissão para excluir esta receita");
        }

        receitaRepository.delete(receita);
    }

    private ReceitaResponseDTO converterParaDTO(Receita receita) {
        List<ReceitaResponseDTO.IngredienteResponseDTO> ingredientes = new ArrayList<>();

        if (receita.getIngredientes() != null) {
            ingredientes = receita.getIngredientes().stream()
                    .map(i -> ReceitaResponseDTO.IngredienteResponseDTO.builder()
                            .idProduto(i.getProduto().getId())
                            .nomeProduto(i.getProduto().getNome())
                            .quantidade(i.getQuantidade())
                            .build())
                    .collect(Collectors.toList());
        }

        return ReceitaResponseDTO.builder()
                .idReceita(receita.getIdReceita())
                .titulo(receita.getTitulo())
                .dataCriacao(receita.getDataCriacao())
                .ingredientes(ingredientes)
                .build();
    }
}

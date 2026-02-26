package com.mercearia.pontocerto.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.ResgateSolicitacaoRequestDTO;
import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.model.ResgateSolicitacao;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.ProdutoRepository;
import com.mercearia.pontocerto.repositories.ResgateSolicitacaoRepository;
import com.mercearia.pontocerto.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ResgateSolicitacaoService {

    private final ResgateSolicitacaoRepository repository;
    private final UserRepository userRepository;
    private final ProdutoRepository produtoRepository;

    public List<ResgateSolicitacao> listarTodos() {
        return repository.findAll();
    }

    private String gerarCodigo() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @Transactional
    public ResgateSolicitacao criarSolicitacao(ResgateSolicitacaoRequestDTO request) {

        // Pega o usuário logado
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName(); // pega o username do logado
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        // Buscar produto
        Produto produto = produtoRepository.findById(request.getProdutoId())
                .orElseThrow(() -> new RuntimeException("Produto não encontrado"));

        // Validar se produto usa pontos
        if (produto.getValorEmPontos() == null || produto.getValorEmPontos() <= 0) {
            throw new RuntimeException("Produto não elegível à troca por pontos");
        }

        // Validar pontos do usuário
        if (user.getPontos() < produto.getValorEmPontos()) {
            throw new RuntimeException("Usuário não possui pontos suficientes");
        }

        // Descontar pontos
        user.setPontos(user.getPontos() - produto.getValorEmPontos());
        userRepository.save(user);

        // Criar solicitação
        ResgateSolicitacao solicitacao = ResgateSolicitacao.builder()
                .user(user)
                .produto(produto)
                .pontosTotais(produto.getValorEmPontos())
                .codigoRetirada(gerarCodigo())
                .status(ResgateSolicitacao.StatusResgate.PENDENTE)
                .build();

        return repository.save(solicitacao);
    }

    public Optional<ResgateSolicitacao> buscarPorCodigo(String codigo) {
        return repository.findByCodigoRetirada(codigo);
    }

    public boolean validarCodigo(String codigo) {
        return repository.existsByCodigoRetirada(codigo);
    }

    @Transactional
    public ResgateSolicitacao atualizarStatus(Long id, ResgateSolicitacao.StatusResgate status) {
        ResgateSolicitacao solicitacao = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Solicitação não encontrada"));

        solicitacao.setStatus(status);

        if (status == ResgateSolicitacao.StatusResgate.ENTREGUE) {
            solicitacao.setDataResgate(LocalDateTime.now());
        }

        return repository.save(solicitacao);
    }

    public List<ResgateSolicitacao> listarPorUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return repository.findByUserUsername(username);
    }

    @Transactional
    public ResgateSolicitacao confirmarRetirada(Long id) {

        ResgateSolicitacao r = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Solicitação não encontrada"));

        // Apenas resgates pendentes ou aprovados podem ser entregues
        if (r.getStatus() != ResgateSolicitacao.StatusResgate.PENDENTE &&
                r.getStatus() != ResgateSolicitacao.StatusResgate.APROVADO) {
            throw new RuntimeException("Este resgate não pode ser entregue");
        }

        r.setStatus(ResgateSolicitacao.StatusResgate.ENTREGUE);
        r.setDataResgate(LocalDateTime.now());

        return repository.save(r);
    }

}

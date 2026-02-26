package com.mercearia.pontocerto.services;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.PromocaoDTO;
import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.model.Promocao;
import com.mercearia.pontocerto.repositories.ProdutoRepository;
import com.mercearia.pontocerto.repositories.PromocaoRepository;

@Service
public class PromocaoService {

    private final PromocaoRepository promocaoRepository;
    private final ProdutoRepository produtoRepository;

    public PromocaoService(PromocaoRepository promocaoRepository, ProdutoRepository produtoRepository) {
        this.promocaoRepository = promocaoRepository;
        this.produtoRepository = produtoRepository;
    }

    @Transactional
    public Promocao criarPromocao(PromocaoDTO dto) {
        Produto produto = produtoRepository.findById(dto.getIdProduto())
                .orElseThrow(() -> new RuntimeException("Produto não encontrado."));

        Promocao promocao = Promocao.builder()
                
                .descontoPercentual(dto.getDescontoPercentual())
                .dataInicio(dto.getDataInicio() != null ? dto.getDataInicio() : LocalDate.now())
                .dataFim(dto.getDataFim())
                .produto(produto)
                .titulo(dto.getTitulo())
                .fraseImpacto(dto.getFraseImpacto())
                .status(true)
                .build();

        return promocaoRepository.save(promocao);
    }

    public List<Promocao> listarAtivas() {
        return promocaoRepository.findAtivas();
    }

    public Optional<Promocao> buscarPorId(Long id) {
        return promocaoRepository.findById(id);
    }

    @Transactional
    public Promocao atualizarPromocao(Long id, PromocaoDTO dto) {
        Promocao promocao = promocaoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promoção não encontrada."));

        if (dto.getIdProduto() != null) {
            Produto produto = produtoRepository.findById(dto.getIdProduto())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado."));
            promocao.setProduto(produto);
        }

        if (dto.getDescontoPercentual() != null)
            promocao.setDescontoPercentual(dto.getDescontoPercentual());
        if (dto.getDataInicio() != null)
            promocao.setDataInicio(dto.getDataInicio());
        if (dto.getDataFim() != null)
            promocao.setDataFim(dto.getDataFim());
        if (dto.getTitulo() != null)
            promocao.setTitulo(dto.getTitulo());
        if (dto.getFraseImpacto() != null)
            promocao.setFraseImpacto(dto.getFraseImpacto());
        promocao.setStatus(dto.isStatus());

        return promocaoRepository.save(promocao);
    }

    @Transactional
    public void encerrarPromocao(Long id) {
        Promocao promocao = promocaoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promoção não encontrada."));
        promocao.setStatus(false);
        promocaoRepository.save(promocao);
    }

    @Transactional
    public void deletarPromocao(Long id) {
        if (!promocaoRepository.existsById(id)) {
            throw new RuntimeException("Promoção não encontrada para exclusão.");
        }
        promocaoRepository.deleteById(id);
    }

    @Transactional
    public void atualizarPromocoesExpiradas() {
        List<Promocao> expiradas = promocaoRepository.findExpiradas(LocalDate.now());
        expiradas.forEach(p -> p.setStatus(false));
        promocaoRepository.saveAll(expiradas);
    }
}

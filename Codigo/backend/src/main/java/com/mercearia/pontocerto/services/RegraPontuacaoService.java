package com.mercearia.pontocerto.services;

import com.mercearia.pontocerto.model.RegraPontuacao;
import com.mercearia.pontocerto.repositories.RegraPontuacaoRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class RegraPontuacaoService {

    private final RegraPontuacaoRepository regraPontuacaoRepository;

    public RegraPontuacaoService(RegraPontuacaoRepository regraPontuacaoRepository) {
        this.regraPontuacaoRepository = regraPontuacaoRepository;
    }

    public List<RegraPontuacao> listarTodos() {
        return regraPontuacaoRepository.findAll();
    }

    public Optional<RegraPontuacao> buscarPorId(Long id) {
        return regraPontuacaoRepository.findById(id);
    }

    public RegraPontuacao salvar(RegraPontuacao regraPontuacao) {
        return regraPontuacaoRepository.save(regraPontuacao);
    }

    public RegraPontuacao atualizar(Long id, RegraPontuacao regraAtualizada) {
        return regraPontuacaoRepository.findById(id).map(regra -> {
            regra.setValorMinimoCompra(regraAtualizada.getValorMinimoCompra());
            regra.setPontosPorValor(regraAtualizada.getPontosPorValor());
            regra.setTetoMaximoPontos(regraAtualizada.getTetoMaximoPontos());
            regra.setAtivo(regraAtualizada.getAtivo());
            regra.setDataInicio(regraAtualizada.getDataInicio());
            regra.setDataFim(regraAtualizada.getDataFim());
            return regraPontuacaoRepository.save(regra);
        }).orElseThrow(() -> new RuntimeException("Regra de pontuação não encontrada!"));
    }

    public void deletar(Long id) {
        regraPontuacaoRepository.deleteById(id);
    }
}

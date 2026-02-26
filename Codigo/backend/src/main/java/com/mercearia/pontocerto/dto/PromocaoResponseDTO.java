package com.mercearia.pontocerto.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.mercearia.pontocerto.model.Promocao;

import lombok.Data;

@Data
public class PromocaoResponseDTO {
    private Long idPromocao;
    private String titulo;
    private String fraseImpacto;
    private BigDecimal descontoPercentual;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private boolean status;

    private Long idProduto;
    private String nomeProduto;
    private BigDecimal precoOriginal;
    private BigDecimal precoPromocional; // adicionado
    private String imagemProduto;

    public PromocaoResponseDTO(Promocao p) {
        this.idPromocao = p.getIdPromocao();
        this.titulo = p.getTitulo();
        this.fraseImpacto = p.getFraseImpacto();
        this.descontoPercentual = p.getDescontoPercentual() != null ? p.getDescontoPercentual() : BigDecimal.ZERO;
        this.dataInicio = p.getDataInicio();
        this.dataFim = p.getDataFim();
        this.status = p.isStatus();

        if (p.getProduto() != null) {
            this.idProduto = p.getProduto().getId();
            this.nomeProduto = p.getProduto().getNome();
            this.precoOriginal = p.getProduto().getPreco() != null ? p.getProduto().getPreco() : BigDecimal.ZERO;
            this.imagemProduto = p.getProduto().getUrlImagem();

            // Calcula o preço promocional automaticamente
            this.precoPromocional = this.precoOriginal
                    .multiply(BigDecimal.ONE.subtract(this.descontoPercentual.divide(BigDecimal.valueOf(100))));
        } else {
            this.precoOriginal = BigDecimal.ZERO;
            this.precoPromocional = BigDecimal.ZERO;
        }
    }
}
